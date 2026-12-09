import time
import random
from django.conf import settings
from django.db import models


def _gen_code(prefix: str) -> str:
    return f'{prefix}-{int(time.time() * 1000)}-{random.randint(10, 99)}'


class Stay(models.Model):
    code = models.CharField(max_length=64, unique=True, db_index=True, blank=True)
    name = models.CharField(max_length=200)
    location = models.CharField(max_length=255)
    city = models.CharField(max_length=100, default='Bangalore')
    rent = models.PositiveIntegerField()
    deposit = models.PositiveIntegerField(default=0)
    type = models.CharField(max_length=50, default='PG')
    gender = models.CharField(max_length=30, default='Any')
    rating = models.FloatField(default=5.0)
    reviews_count = models.PositiveIntegerField(default=1)
    image = models.URLField(max_length=500, blank=True, default='')
    images = models.JSONField(default=list, blank=True)
    description = models.TextField(blank=True, default='')
    facilities = models.JSONField(default=list, blank=True)
    room_details = models.TextField(blank=True, default='')
    house_rules = models.JSONField(default=list, blank=True)
    availability = models.CharField(max_length=120, default='Available Now')
    featured = models.BooleanField(default=False)

    owner_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='stays',
    )
    owner_name = models.CharField(max_length=150, blank=True, default='')
    owner_phone = models.CharField(max_length=30, blank=True, default='')
    owner_email = models.EmailField(blank=True, default='')
    owner_rating = models.FloatField(default=4.9)
    owner_properties_count = models.PositiveIntegerField(default=1)
    owner_response_rate = models.CharField(max_length=60, default='Within 30 mins')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.code:
            self.code = _gen_code('stay')
        if not self.deposit and self.rent:
            self.deposit = self.rent * 2
        if self.owner_email:
            self.owner_email = self.owner_email.strip().lower()
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.name} ({self.code})'


class FoodItem(models.Model):
    code = models.CharField(max_length=64, unique=True, db_index=True, blank=True)
    name = models.CharField(max_length=200)
    price = models.PositiveIntegerField()
    category = models.CharField(max_length=60, default='Lunch')
    food_type = models.CharField(max_length=40, default='Vegetarian')
    rating = models.FloatField(default=5.0)
    reviews_count = models.PositiveIntegerField(default=1)
    image = models.URLField(max_length=500, blank=True, default='')
    description = models.TextField(blank=True, default='')
    ingredients = models.JSONField(default=list, blank=True)
    available_quantity = models.PositiveIntegerField(default=10)
    delivery_info = models.CharField(max_length=255, blank=True, default='Fresh homemade delivery within 30-45 mins.')
    featured = models.BooleanField(default=False)

    cook_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='foods',
    )
    cook_name = models.CharField(max_length=150, blank=True, default='')
    cook_role = models.CharField(max_length=120, default='Home Cook')
    cook_experience = models.CharField(max_length=100, default='5+ years of home cooking')
    cook_phone = models.CharField(max_length=30, blank=True, default='')
    cook_email = models.EmailField(blank=True, default='')
    cook_location = models.CharField(max_length=200, blank=True, default='Bangalore')
    cook_rating = models.FloatField(default=4.9)
    cook_orders_fulfilled = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.code:
            self.code = _gen_code('food')
        if self.cook_email:
            self.cook_email = self.cook_email.strip().lower()
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.name} ({self.code})'


class StayBooking(models.Model):
    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Accepted', 'Accepted'),
        ('Rejected', 'Rejected'),
        ('Cancelled', 'Cancelled'),
    ]

    code = models.CharField(max_length=64, unique=True, db_index=True, blank=True)
    stay = models.ForeignKey(Stay, null=True, blank=True, on_delete=models.SET_NULL, related_name='bookings')
    stay_code = models.CharField(max_length=64)
    stay_name = models.CharField(max_length=200)
    location = models.CharField(max_length=255)
    rent = models.PositiveIntegerField()
    deposit = models.PositiveIntegerField(default=0)
    check_in_date = models.CharField(max_length=30)
    duration = models.CharField(max_length=60)
    occupants = models.PositiveIntegerField(default=1)
    special_requests = models.TextField(blank=True, default='None')
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='Pending')

    customer_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='stay_bookings',
    )
    customer_name = models.CharField(max_length=150)
    customer_email = models.EmailField()
    customer_phone = models.CharField(max_length=30)
    owner_email = models.EmailField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.code:
            self.code = f'BK-{random.randint(100, 999)}{int(time.time()) % 100}'
        if self.customer_email:
            self.customer_email = self.customer_email.strip().lower()
        if self.owner_email:
            self.owner_email = self.owner_email.strip().lower()
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.code} - {self.stay_name}'


class FoodOrder(models.Model):
    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Accepted', 'Accepted'),
        ('Preparing', 'Preparing'),
        ('Ready for Delivery', 'Ready for Delivery'),
        ('Delivered', 'Delivered'),
        ('Rejected', 'Rejected'),
        ('Cancelled', 'Cancelled'),
    ]

    code = models.CharField(max_length=64, unique=True, db_index=True, blank=True)
    items = models.JSONField(default=list)
    subtotal = models.PositiveIntegerField()
    delivery_charge = models.PositiveIntegerField(default=0)
    packaging_fee = models.PositiveIntegerField(default=0)
    total_amount = models.PositiveIntegerField()
    delivery_type = models.CharField(max_length=60, default='Home Delivery')
    address = models.TextField(blank=True, default='')
    contact_number = models.CharField(max_length=30)
    time_slot = models.CharField(max_length=120)
    notes = models.TextField(blank=True, default='')
    status = models.CharField(max_length=40, choices=STATUS_CHOICES, default='Pending')
    cook_email = models.EmailField(blank=True, default='')

    customer_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='food_orders',
    )
    customer_name = models.CharField(max_length=150)
    customer_email = models.EmailField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.code:
            self.code = f'ORD-{random.randint(100, 999)}{int(time.time()) % 100}'
        if self.customer_email:
            self.customer_email = self.customer_email.strip().lower()
        if self.cook_email:
            self.cook_email = self.cook_email.strip().lower()
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.code} - {self.customer_name}'


class ChatConversation(models.Model):
    code = models.CharField(max_length=64, unique=True, db_index=True, blank=True)
    type = models.CharField(max_length=20, default='host')
    title = models.CharField(max_length=150)
    host_name = models.CharField(max_length=150)
    host_email = models.EmailField(db_index=True)
    customer_name = models.CharField(max_length=150)
    customer_email = models.EmailField(db_index=True)
    food_item = models.JSONField(null=True, blank=True)
    order_id = models.CharField(max_length=64, null=True, blank=True)
    booking_id = models.CharField(max_length=64, blank=True, default='')
    online = models.BooleanField(default=True)
    last_active = models.CharField(max_length=60, default='Online now')
    unread_by_customer = models.PositiveIntegerField(default=0)
    unread_by_host = models.PositiveIntegerField(default=0)
    last_message = models.TextField(blank=True, default='')
    last_updated = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-last_updated']

    def save(self, *args, **kwargs):
        if not self.code:
            self.code = _gen_code('conv')
        if self.host_email:
            self.host_email = self.host_email.strip().lower()
        if self.customer_email:
            self.customer_email = self.customer_email.strip().lower()
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.customer_email} <-> {self.host_email}'


class ChatMessage(models.Model):
    conversation = models.ForeignKey(
        ChatConversation,
        on_delete=models.CASCADE,
        related_name='messages',
    )
    code = models.CharField(max_length=64, unique=True, blank=True)
    sender_type = models.CharField(max_length=20)
    sender_name = models.CharField(max_length=150)
    text = models.TextField()
    timestamp = models.CharField(max_length=40)
    food_context = models.CharField(max_length=255, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at', 'id']

    def save(self, *args, **kwargs):
        if not self.code:
            self.code = _gen_code('msg')
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.sender_name}: {self.text[:40]}'


class UserFeedback(models.Model):
    CATEGORY_CHOICES = [
        ('Complaint', 'Complaint'),
        ('Feedback', 'Feedback'),
        ('General Inquiry', 'General Inquiry'),
    ]

    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES)
    name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=30, blank=True, default='')
    subject = models.CharField(max_length=200)
    message = models.TextField()
    submitted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='feedback_submissions',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if self.email:
            self.email = self.email.strip().lower()
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.category}: {self.subject}'
