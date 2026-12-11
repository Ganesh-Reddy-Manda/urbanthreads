from decimal import Decimal
from rest_framework import serializers

from .models import Cart, CartItem


class CartItemSerializer(serializers.ModelSerializer):
    product_title = serializers.ReadOnlyField(source='product.title')
    product_brand = serializers.ReadOnlyField(source='product.brand')
    product_size = serializers.ReadOnlyField(source='product.size')
    product_colour = serializers.ReadOnlyField(source='product.colour')
    product_price = serializers.DecimalField(
        source='product.price',
        max_digits=10,
        decimal_places=2,
        read_only=True,
    )
    product_image_url = serializers.ReadOnlyField(source='product.image_url')

    class Meta:
        model = CartItem
        fields = (
            'id',
            'product',
            'product_title',
            'product_brand',
            'product_size',
            'product_colour',
            'product_price',
            'product_image_url',
            'quantity',
        )


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_items = serializers.SerializerMethodField()
    total_price = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ('id', 'items', 'total_items', 'total_price')

    def get_total_items(self, obj):
        return sum(item.quantity for item in obj.items.all())

    def get_total_price(self, obj):
        total = sum(
            (item.product.price * item.quantity for item in obj.items.all()),
            Decimal('0.00'),
        )
        return f'{total:.2f}'
