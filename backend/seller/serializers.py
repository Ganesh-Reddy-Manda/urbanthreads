from rest_framework import serializers

from orders.models import OrderItem
from products.models import Product


class SellerProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = (
            'id',
            'title',
            'brand',
            'size',
            'colour',
            'category',
            'price',
            'image_url',
            'rating',
            'total_reviews',
            'availability',
            'is_designer',
        )


NEXT_STATUS_MAP = {
    'placed': 'shipped',
    'shipped': 'delivered',
}


class SellerOrderItemSerializer(serializers.ModelSerializer):
    order_id = serializers.ReadOnlyField(source='order.id')
    order_number = serializers.ReadOnlyField(source='order.order_number')
    order_date = serializers.ReadOnlyField(source='order.created_at')
    customer_name = serializers.ReadOnlyField(source='order.full_name')
    packaging = serializers.ReadOnlyField(source='order.packaging')
    amount = serializers.SerializerMethodField()
    next_status = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = (
            'id',
            'order_id',
            'order_number',
            'order_date',
            'customer_name',
            'packaging',
            'product',
            'title',
            'brand',
            'size',
            'colour',
            'image_url',
            'price',
            'quantity',
            'amount',
            'status',
            'next_status',
        )

    def get_amount(self, obj):
        return f'{(obj.price * obj.quantity):.2f}'

    def get_next_status(self, obj):
        return NEXT_STATUS_MAP.get(obj.status)
