from decimal import Decimal
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from cart.views import get_user_cart

from .models import Order, OrderItem
from .serializers import CheckoutSerializer, OrderSerializer


class OrderListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        orders = Order.objects.filter(user=request.user).prefetch_related('items')
        return Response(OrderSerializer(orders, many=True).data)

    def post(self, request):
        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        cart = get_user_cart(request.user)
        cart_items = list(cart.items.select_related('product', 'product__seller'))
        if not cart_items:
            return Response(
                {'detail': 'Your cart is empty.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        data = serializer.validated_data
        addr = data['address']
        total_amount = sum(
            (item.product.price * item.quantity for item in cart_items),
            Decimal('0.00'),
        )

        with transaction.atomic():
            order = Order.objects.create(
                user=request.user,
                payment_method=data['payment_method'],
                packaging=data['packaging'],
                full_name=addr['full_name'],
                phone=addr['phone'],
                address=addr['address'],
                city=addr['city'],
                state=addr['state'],
                pincode=addr['pincode'],
                total_amount=total_amount,
                status=Order.STATUS_PLACED,
                is_paid=(data['payment_method'] == Order.PAYMENT_CARD),
            )
            OrderItem.objects.bulk_create([
                OrderItem(
                    order=order,
                    product=item.product,
                    seller=item.product.seller,
                    title=item.product.title,
                    brand=item.product.brand,
                    size=item.product.size,
                    colour=item.product.colour,
                    image_url=item.product.image_url,
                    price=item.product.price,
                    quantity=item.quantity,
                    status=Order.STATUS_PLACED,
                )
                for item in cart_items
            ])
            cart.items.all().delete()

        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class OrderDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        order = get_object_or_404(
            Order.objects.prefetch_related('items'),
            pk=pk,
            user=request.user,
        )
        return Response(OrderSerializer(order).data)


class OrderCancelView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        order = get_object_or_404(
            Order.objects.prefetch_related('items'),
            pk=pk,
            user=request.user,
        )
        if not order.can_cancel:
            return Response(
                {'detail': 'Only orders in placed status can be cancelled.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        with transaction.atomic():
            order.items.update(status=Order.STATUS_CANCELLED)
            order.status = Order.STATUS_CANCELLED
            order.save(update_fields=['status'])

        return Response(OrderSerializer(order).data, status=status.HTTP_200_OK)
