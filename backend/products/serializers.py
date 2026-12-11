from decimal import Decimal
from rest_framework import serializers

from .models import Product


class ProductSerializer(serializers.ModelSerializer):
    imageUrl = serializers.URLField(source='image_url', max_length=500)
    price = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal('0.01'),
    )
    seller_username = serializers.ReadOnlyField(source='seller.username')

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
            'imageUrl',
            'rating',
            'total_reviews',
            'description',
            'availability',
            'designer_note',
            'is_designer',
            'seller',
            'seller_username',
        )
        read_only_fields = ('id', 'rating', 'total_reviews', 'seller', 'seller_username')

    def validate(self, attrs):
        is_designer = attrs.get(
            'is_designer',
            self.instance.is_designer if self.instance else False,
        )
        if not is_designer:
            attrs['designer_note'] = ''
        return attrs
