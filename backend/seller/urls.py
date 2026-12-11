from django.urls import path

from .views import (
    SellerDashboardView,
    SellerOrderAdvanceView,
    SellerOrderListView,
    SellerProductListView,
)

urlpatterns = [
    path('products/', SellerProductListView.as_view(), name='seller-products'),
    path('orders/', SellerOrderListView.as_view(), name='seller-orders'),
    path('orders/<int:pk>/', SellerOrderAdvanceView.as_view(), name='seller-order-advance'),
    path('dashboard/', SellerDashboardView.as_view(), name='seller-dashboard'),
]
