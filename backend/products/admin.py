from django.contrib import admin

from .models import Product


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'brand', 'category', 'price', 'is_designer', 'seller')
    list_filter = ('category', 'is_designer', 'availability')
    search_fields = ('title', 'brand')
