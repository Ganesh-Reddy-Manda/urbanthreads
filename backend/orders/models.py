from decimal import Decimal
import uuid
from django.conf import settings
from django.db import models

from products.models import Product


def generate_order_number():
    return f'UT-{uuid.uuid4().hex[:8].upper()}'


class Order(models.Model):
    STATUS_PLACED = 'placed'
    STATUS_SHIPPED = 'shipped'
    STATUS_DELIVERED = 'delivered'
    STATUS_CANCELLED = 'cancelled'
    STATUS_CHOICES = [
        (STATUS_PLACED, 'placed'),
        (STATUS_SHIPPED, 'shipped'),
        (STATUS_DELIVERED, 'delivered'),
        (STATUS_CANCELLED, 'cancelled'),
    ]

    PAYMENT_COD = 'COD'
    PAYMENT_CARD = 'CARD'
    PAYMENT_CHOICES = [
        (PAYMENT_COD, 'Cash on Delivery'),
        (PAYMENT_CARD, 'Card'),
    ]

    PACKAGING_STANDARD = 'STANDARD'
    PACKAGING_DISCREET = 'DISCREET'
    PACKAGING_CHOICES = [
        (PACKAGING_STANDARD, 'Standard Packaging'),
        (PACKAGING_DISCREET, 'Discreet Packaging'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='orders',
    )
    order_number = models.CharField(
        max_length=20,
        unique=True,
        default=generate_order_number,
    )
    payment_method = models.CharField(
        max_length=10,
        choices=PAYMENT_CHOICES,
        default=PAYMENT_COD,
    )
    packaging = models.CharField(
        max_length=20,
        choices=PACKAGING_CHOICES,
        default=PACKAGING_STANDARD,
    )
    full_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=30)
    address = models.TextField()
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    pincode = models.CharField(max_length=20)

    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_PLACED)
    is_paid = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at', '-id']

    @property
    def can_cancel(self):
        return self.status == self.STATUS_PLACED

    def sync_status(self):
        """Move the order at the pace of its slowest row."""
        statuses = list(self.items.values_list('status', flat=True))
        if not statuses:
            return
        if all(s == self.STATUS_CANCELLED for s in statuses):
            self.status = self.STATUS_CANCELLED
        else:
            active = [s for s in statuses if s != self.STATUS_CANCELLED]
            if all(s == self.STATUS_DELIVERED for s in active):
                self.status = self.STATUS_DELIVERED
                if self.payment_method == self.PAYMENT_COD:
                    self.is_paid = True
            elif all(s in (self.STATUS_SHIPPED, self.STATUS_DELIVERED) for s in active):
                self.status = self.STATUS_SHIPPED
            else:
                self.status = self.STATUS_PLACED
        self.save(update_fields=['status', 'is_paid'])

    def __str__(self):
        return f'{self.order_number} ({self.status})'


class OrderItem(models.Model):
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='items',
    )
    product = models.ForeignKey(
        Product,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='order_items',
    )
    seller = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='sold_order_items',
    )
    # Copied snapshot fields so price/product edits or deletion never alter old orders
    title = models.CharField(max_length=255)
    brand = models.CharField(max_length=120)
    size = models.CharField(max_length=10)
    colour = models.CharField(max_length=60)
    image_url = models.URLField(max_length=500)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    quantity = models.PositiveIntegerField(default=1)
    status = models.CharField(
        max_length=20,
        choices=Order.STATUS_CHOICES,
        default=Order.STATUS_PLACED,
    )

    class Meta:
        ordering = ['id']

    @property
    def subtotal(self):
        return self.price * self.quantity

    def __str__(self):
        return f'{self.quantity} x {self.title} ({self.order.order_number})'
