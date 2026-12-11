from datetime import timedelta
from decimal import Decimal
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.filters import SearchFilter
from rest_framework.response import Response
from rest_framework.views import APIView

from orders.models import Order, OrderItem
from products.models import Product
from products.pagination import ProductPagination
from users.permissions import IsSeller

from .serializers import (
    NEXT_STATUS_MAP,
    SellerOrderItemSerializer,
    SellerProductSerializer,
)


class SellerProductListView(generics.ListAPIView):
    permission_classes = [IsSeller]
    serializer_class = SellerProductSerializer
    pagination_class = ProductPagination
    filter_backends = [SearchFilter]
    search_fields = ['title', 'brand']

    def get_queryset(self):
        return Product.objects.filter(seller=self.request.user).order_by('id')


class SellerOrderListView(generics.ListAPIView):
    permission_classes = [IsSeller]
    serializer_class = SellerOrderItemSerializer

    def get_queryset(self):
        qs = (
            OrderItem.objects
            .filter(seller=self.request.user)
            .select_related('order', 'product')
            .order_by('-order__created_at', '-id')
        )
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs


class SellerOrderAdvanceView(APIView):
    permission_classes = [IsSeller]

    def patch(self, request, pk):
        item = get_object_or_404(
            OrderItem.objects.select_related('order'),
            pk=pk,
            seller=request.user,
        )
        expected_next = NEXT_STATUS_MAP.get(item.status)
        if not expected_next:
            return Response(
                {'detail': f'Order item is already {item.status} and cannot move forward.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        requested_status = request.data.get('status')
        if requested_status and requested_status != expected_next:
            return Response(
                {'detail': f'Invalid status transition. Expected {expected_next}.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        with transaction.atomic():
            item.status = expected_next
            item.save(update_fields=['status'])
            item.order.sync_status()

        return Response(SellerOrderItemSerializer(item).data, status=status.HTTP_200_OK)


class SellerDashboardView(APIView):
    permission_classes = [IsSeller]

    def get(self, request):
        seller_items = list(
            OrderItem.objects
            .filter(seller=request.user)
            .select_related('order')
            .order_by('-order__created_at', '-id')
        )
        total_products = Product.objects.filter(seller=request.user).count()

        items_by_status = {
            Order.STATUS_PLACED: 0,
            Order.STATUS_SHIPPED: 0,
            Order.STATUS_DELIVERED: 0,
            Order.STATUS_CANCELLED: 0,
        }
        total_revenue = Decimal('0.00')
        total_units_sold = 0
        distinct_orders = set()
        still_to_ship_items = []
        product_totals = {}

        today = timezone.localdate()
        day_buckets = {}
        for offset in range(6, -1, -1):
            day = today - timedelta(days=offset)
            day_buckets[day] = {
                'date': day.isoformat(),
                'label': day.strftime('%a %d'),
                'revenue': Decimal('0.00'),
                'orders': set(),
                'units': 0,
            }

        for item in seller_items:
            items_by_status[item.status] = items_by_status.get(item.status, 0) + 1

            if item.status == Order.STATUS_PLACED:
                still_to_ship_items.append(item)

            if item.status != Order.STATUS_CANCELLED:
                line_amount = item.price * item.quantity
                total_revenue += line_amount
                total_units_sold += item.quantity
                distinct_orders.add(item.order_id)

                item_date = timezone.localtime(item.order.created_at).date()
                if item_date in day_buckets:
                    day_buckets[item_date]['revenue'] += line_amount
                    day_buckets[item_date]['orders'].add(item.order_id)
                    day_buckets[item_date]['units'] += item.quantity

                key = (item.title, item.brand)
                if key not in product_totals:
                    product_totals[key] = {
                        'title': item.title,
                        'brand': item.brand,
                        'image_url': item.image_url,
                        'units_sold': 0,
                        'revenue': Decimal('0.00'),
                    }
                product_totals[key]['units_sold'] += item.quantity
                product_totals[key]['revenue'] += line_amount

        last_7_days = [
            {
                'date': bucket['date'],
                'label': bucket['label'],
                'revenue': float(bucket['revenue']),
                'orders': len(bucket['orders']),
                'units': bucket['units'],
            }
            for bucket in day_buckets.values()
        ]

        top_products = sorted(
            product_totals.values(),
            key=lambda p: (p['units_sold'], p['revenue']),
            reverse=True,
        )[:5]
        for p in top_products:
            p['revenue'] = f"{p['revenue']:.2f}"

        return Response({
            'cards': {
                'total_revenue': f'{total_revenue:.2f}',
                'total_orders': len(distinct_orders),
                'total_units_sold': total_units_sold,
                'total_products': total_products,
                'pending_to_ship': len(still_to_ship_items),
            },
            'still_to_ship': SellerOrderItemSerializer(still_to_ship_items[:5], many=True).data,
            'last_7_days': last_7_days,
            'top_products': top_products,
            'items_by_status': items_by_status,
        })
