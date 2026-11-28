from django.urls import path

from .views import (
    ChatListView,
    ChatMarkReadView,
    ChatSendMessageView,
    ChatStartView,
    FoodDetailView,
    FoodListCreateView,
    FoodOrderListCreateView,
    FoodOrderStatusView,
    HealthView,
    StayBookingListCreateView,
    StayBookingStatusView,
    StayDetailView,
    StayListCreateView,
    VerifiedHostsListView,
)

urlpatterns = [
    path('health/', HealthView.as_view(), name='health'),
    path('stays/', StayListCreateView.as_view(), name='stay-list-create'),
    path('stays/<str:code>/', StayDetailView.as_view(), name='stay-detail'),
    path('foods/', FoodListCreateView.as_view(), name='food-list-create'),
    path('foods/<str:code>/', FoodDetailView.as_view(), name='food-detail'),
    path('bookings/', StayBookingListCreateView.as_view(), name='booking-list-create'),
    path('bookings/<str:code>/status/', StayBookingStatusView.as_view(), name='booking-status'),
    path('orders/', FoodOrderListCreateView.as_view(), name='order-list-create'),
    path('orders/<str:code>/status/', FoodOrderStatusView.as_view(), name='order-status'),
    path('hosts/', VerifiedHostsListView.as_view(), name='verified-hosts'),
    path('chats/', ChatListView.as_view(), name='chat-list'),
    path('chats/start/', ChatStartView.as_view(), name='chat-start'),
    path('chats/<str:code>/messages/', ChatSendMessageView.as_view(), name='chat-send-message'),
    path('chats/<str:code>/read/', ChatMarkReadView.as_view(), name='chat-mark-read'),
]
