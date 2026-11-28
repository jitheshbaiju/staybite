from django.contrib import admin

from .models import ChatConversation, ChatMessage, FoodItem, FoodOrder, Stay, StayBooking


@admin.register(Stay)
class StayAdmin(admin.ModelAdmin):
    list_display = ('code', 'name', 'city', 'type', 'gender', 'rent', 'owner_email', 'featured')
    list_filter = ('type', 'gender', 'city', 'featured')
    search_fields = ('code', 'name', 'location', 'owner_email')


@admin.register(FoodItem)
class FoodItemAdmin(admin.ModelAdmin):
    list_display = ('code', 'name', 'category', 'food_type', 'price', 'available_quantity', 'cook_email')
    list_filter = ('category', 'food_type', 'featured')
    search_fields = ('code', 'name', 'cook_name', 'cook_email')


@admin.register(StayBooking)
class StayBookingAdmin(admin.ModelAdmin):
    list_display = ('code', 'stay_name', 'customer_name', 'customer_email', 'check_in_date', 'status')
    list_filter = ('status', 'duration')
    search_fields = ('code', 'stay_name', 'customer_name', 'customer_email', 'owner_email')


@admin.register(FoodOrder)
class FoodOrderAdmin(admin.ModelAdmin):
    list_display = ('code', 'customer_name', 'customer_email', 'cook_email', 'total_amount', 'delivery_type', 'status')
    list_filter = ('status', 'delivery_type')
    search_fields = ('code', 'customer_name', 'customer_email', 'cook_email')


@admin.register(ChatConversation)
class ChatConversationAdmin(admin.ModelAdmin):
    list_display = ('code', 'title', 'customer_email', 'host_email', 'unread_by_customer', 'unread_by_host')
    search_fields = ('code', 'title', 'customer_email', 'host_email')


@admin.register(ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    list_display = ('code', 'conversation', 'sender_type', 'sender_name', 'timestamp')
    list_filter = ('sender_type',)
    search_fields = ('text', 'sender_name')
