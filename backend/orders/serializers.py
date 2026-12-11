from rest_framework import serializers

from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    subtotal = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = (
            'id',
            'product',
            'title',
            'brand',
            'size',
            'colour',
            'image_url',
            'price',
            'quantity',
            'subtotal',
            'status',
        )

    def get_subtotal(self, obj):
        return f'{(obj.price * obj.quantity):.2f}'


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    item_count = serializers.SerializerMethodField()
    can_cancel = serializers.BooleanField(read_only=True)
    address_details = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = (
            'id',
            'order_number',
            'payment_method',
            'packaging',
            'address_details',
            'total_amount',
            'status',
            'is_paid',
            'can_cancel',
            'item_count',
            'items',
            'created_at',
        )

    def get_item_count(self, obj):
        return sum(item.quantity for item in obj.items.all())

    def get_address_details(self, obj):
        return {
            'full_name': obj.full_name,
            'phone': obj.phone,
            'address': obj.address,
            'city': obj.city,
            'state': obj.state,
            'pincode': obj.pincode,
        }


class AddressInputSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    phone = serializers.CharField(max_length=30)
    address = serializers.CharField()
    city = serializers.CharField(max_length=100)
    state = serializers.CharField(max_length=100)
    pincode = serializers.CharField(max_length=20)


class CheckoutSerializer(serializers.Serializer):
    payment_method = serializers.ChoiceField(choices=Order.PAYMENT_CHOICES)
    packaging = serializers.ChoiceField(choices=Order.PACKAGING_CHOICES, default=Order.PACKAGING_STANDARD)
    address = AddressInputSerializer()
