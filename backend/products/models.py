from django.conf import settings
from django.db import models


class Product(models.Model):
    SIZE_CHOICES = [
        ('XS', 'XS'),
        ('S', 'S'),
        ('M', 'M'),
        ('L', 'L'),
        ('XL', 'XL'),
        ('XXL', 'XXL'),
    ]

    CATEGORY_CHOICES = [
        ('Men', 'Men'),
        ('Women', 'Women'),
        ('Footwear', 'Footwear'),
        ('Accessories', 'Accessories'),
        ('Kids', 'Kids'),
    ]

    AVAILABILITY_IN_STOCK = 'In Stock'
    AVAILABILITY_OUT_OF_STOCK = 'Out of Stock'
    AVAILABILITY_CHOICES = [
        (AVAILABILITY_IN_STOCK, 'In Stock'),
        (AVAILABILITY_OUT_OF_STOCK, 'Out of Stock'),
    ]

    title = models.CharField(max_length=255)
    brand = models.CharField(max_length=120)
    size = models.CharField(max_length=10, choices=SIZE_CHOICES, default='M')
    colour = models.CharField(max_length=60, default='Black')
    category = models.CharField(max_length=40, choices=CATEGORY_CHOICES)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    image_url = models.URLField(max_length=500)
    rating = models.FloatField(default=4.5)
    total_reviews = models.PositiveIntegerField(default=0)
    description = models.TextField(blank=True, default='')
    availability = models.CharField(
        max_length=20,
        choices=AVAILABILITY_CHOICES,
        default=AVAILABILITY_IN_STOCK,
    )
    designer_note = models.TextField(blank=True, default='')
    is_designer = models.BooleanField(default=False)
    seller = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='products',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['id']

    def __str__(self):
        return f'{self.title} ({self.brand})'
