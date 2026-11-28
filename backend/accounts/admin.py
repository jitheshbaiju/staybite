from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('email', 'username', 'name', 'role', 'phone', 'is_staff', 'is_superuser', 'is_active')
    list_filter = ('role', 'is_staff', 'is_superuser', 'is_active')
    search_fields = ('email', 'username', 'name', 'phone')
    ordering = ('-date_joined',)

    fieldsets = BaseUserAdmin.fieldsets + (
        ('StayBite Profile', {'fields': ('name', 'phone', 'role', 'bio', 'kitchen_name', 'business_name', 'location')}),
    )
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('StayBite Profile', {'fields': ('email', 'name', 'phone', 'role')}),
    )
