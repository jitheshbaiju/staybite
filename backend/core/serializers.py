from rest_framework import serializers

from .models import ChatConversation, ChatMessage, FoodItem, FoodOrder, Stay, StayBooking, UserFeedback


class PublicStaySerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='code', read_only=True)
    reviewsCount = serializers.IntegerField(source='reviews_count')
    facilities = serializers.SerializerMethodField()
    facilityCount = serializers.SerializerMethodField()

    class Meta:
        model = Stay
        fields = [
            'id',
            'name',
            'location',
            'city',
            'rent',
            'type',
            'gender',
            'rating',
            'reviewsCount',
            'image',
            'facilities',
            'facilityCount',
        ]

    def get_facilities(self, obj):
        return obj.facilities[:3]

    def get_facilityCount(self, obj):
        return len(obj.facilities)


class PublicFoodItemSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='code', read_only=True)
    foodType = serializers.CharField(source='food_type')
    reviewsCount = serializers.IntegerField(source='reviews_count')
    description = serializers.SerializerMethodField()
    cook = serializers.SerializerMethodField()

    class Meta:
        model = FoodItem
        fields = [
            'id',
            'name',
            'price',
            'category',
            'foodType',
            'rating',
            'reviewsCount',
            'image',
            'description',
            'cook',
        ]

    def get_cook(self, obj):
        return {
            'name': obj.cook_name or (obj.cook_user.name if obj.cook_user else 'Home Cook'),
            'location': obj.cook_location or (obj.cook_user.location if obj.cook_user else 'Bangalore'),
            'rating': obj.cook_rating,
            'ordersFulfilled': obj.cook_orders_fulfilled,
        }

    def get_description(self, obj):
        if len(obj.description) <= 70:
            return obj.description
        return f'{obj.description[:67]}...'


class StaySerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='code', read_only=True)
    reviewsCount = serializers.IntegerField(source='reviews_count', required=False)
    roomDetails = serializers.CharField(source='room_details', required=False, allow_blank=True)
    houseRules = serializers.JSONField(source='house_rules', required=False)
    owner = serializers.SerializerMethodField()

    class Meta:
        model = Stay
        fields = [
            'id',
            'name',
            'location',
            'city',
            'rent',
            'deposit',
            'type',
            'gender',
            'rating',
            'reviewsCount',
            'image',
            'images',
            'description',
            'facilities',
            'roomDetails',
            'houseRules',
            'availability',
            'featured',
            'owner',
        ]

    def get_owner(self, obj):
        return {
            'name': obj.owner_name or (obj.owner_user.name if obj.owner_user else 'Property Owner'),
            'phone': obj.owner_phone or (obj.owner_user.phone if obj.owner_user else ''),
            'email': obj.owner_email or (obj.owner_user.email if obj.owner_user else ''),
            'rating': obj.owner_rating,
            'propertiesCount': obj.owner_properties_count,
            'responseRate': obj.owner_response_rate,
        }


class FoodItemSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='code', read_only=True)
    foodType = serializers.CharField(source='food_type', required=False)
    reviewsCount = serializers.IntegerField(source='reviews_count', required=False)
    availableQuantity = serializers.IntegerField(source='available_quantity', required=False)
    deliveryInfo = serializers.CharField(source='delivery_info', required=False, allow_blank=True)
    cook = serializers.SerializerMethodField()

    class Meta:
        model = FoodItem
        fields = [
            'id',
            'name',
            'price',
            'category',
            'foodType',
            'rating',
            'reviewsCount',
            'image',
            'description',
            'ingredients',
            'availableQuantity',
            'deliveryInfo',
            'featured',
            'cook',
        ]

    def get_cook(self, obj):
        return {
            'name': obj.cook_name or (obj.cook_user.name if obj.cook_user else 'Home Cook'),
            'role': obj.cook_role,
            'experience': obj.cook_experience,
            'phone': obj.cook_phone or (obj.cook_user.phone if obj.cook_user else ''),
            'email': obj.cook_email or (obj.cook_user.email if obj.cook_user else ''),
            'location': obj.cook_location or (obj.cook_user.location if obj.cook_user else 'Bangalore'),
            'rating': obj.cook_rating,
            'ordersFulfilled': obj.cook_orders_fulfilled,
        }


class StayBookingSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='code', read_only=True)
    stayId = serializers.CharField(source='stay_code', read_only=True)
    stayName = serializers.CharField(source='stay_name', read_only=True)
    checkInDate = serializers.CharField(source='check_in_date', read_only=True)
    specialRequests = serializers.CharField(source='special_requests', read_only=True)
    customerName = serializers.CharField(source='customer_name', read_only=True)
    customerEmail = serializers.EmailField(source='customer_email', read_only=True)
    customerPhone = serializers.CharField(source='customer_phone', read_only=True)
    ownerEmail = serializers.EmailField(source='owner_email', read_only=True)
    createdAt = serializers.SerializerMethodField()

    class Meta:
        model = StayBooking
        fields = [
            'id',
            'stayId',
            'stayName',
            'location',
            'rent',
            'deposit',
            'checkInDate',
            'duration',
            'occupants',
            'specialRequests',
            'status',
            'createdAt',
            'customerName',
            'customerEmail',
            'customerPhone',
            'ownerEmail',
        ]

    def get_createdAt(self, obj):
        return obj.created_at.strftime('%Y-%m-%d') if obj.created_at else ''


class FoodOrderSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='code', read_only=True)
    deliveryCharge = serializers.IntegerField(source='delivery_charge', read_only=True)
    packagingFee = serializers.IntegerField(source='packaging_fee', read_only=True)
    totalAmount = serializers.IntegerField(source='total_amount', read_only=True)
    deliveryType = serializers.CharField(source='delivery_type', read_only=True)
    contactNumber = serializers.CharField(source='contact_number', read_only=True)
    timeSlot = serializers.CharField(source='time_slot', read_only=True)
    cookEmail = serializers.EmailField(source='cook_email', read_only=True)
    customerName = serializers.CharField(source='customer_name', read_only=True)
    customerEmail = serializers.EmailField(source='customer_email', read_only=True)
    createdAt = serializers.SerializerMethodField()

    class Meta:
        model = FoodOrder
        fields = [
            'id',
            'items',
            'subtotal',
            'deliveryCharge',
            'packagingFee',
            'totalAmount',
            'deliveryType',
            'address',
            'contactNumber',
            'timeSlot',
            'notes',
            'status',
            'cookEmail',
            'customerName',
            'customerEmail',
            'createdAt',
        ]

    def get_createdAt(self, obj):
        return obj.created_at.isoformat() if obj.created_at else ''


class ChatMessageSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='code', read_only=True)
    senderType = serializers.CharField(source='sender_type', read_only=True)
    senderName = serializers.CharField(source='sender_name', read_only=True)
    foodContext = serializers.CharField(source='food_context', read_only=True, allow_null=True)

    class Meta:
        model = ChatMessage
        fields = ['id', 'senderType', 'senderName', 'text', 'timestamp', 'foodContext']


class ChatConversationSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='code', read_only=True)
    hostName = serializers.CharField(source='host_name', read_only=True)
    hostEmail = serializers.EmailField(source='host_email', read_only=True)
    customerName = serializers.CharField(source='customer_name', read_only=True)
    customerEmail = serializers.EmailField(source='customer_email', read_only=True)
    foodItem = serializers.JSONField(source='food_item', read_only=True)
    orderId = serializers.CharField(source='order_id', read_only=True, allow_null=True)
    bookingId = serializers.CharField(source='booking_id', read_only=True)
    lastActive = serializers.CharField(source='last_active', read_only=True)
    unreadByCustomer = serializers.IntegerField(source='unread_by_customer', read_only=True)
    unreadByHost = serializers.IntegerField(source='unread_by_host', read_only=True)
    lastMessage = serializers.CharField(source='last_message', read_only=True)
    lastUpdated = serializers.SerializerMethodField()
    messages = ChatMessageSerializer(many=True, read_only=True)

    class Meta:
        model = ChatConversation
        fields = [
            'id',
            'type',
            'title',
            'hostName',
            'hostEmail',
            'customerName',
            'customerEmail',
            'foodItem',
            'orderId',
            'bookingId',
            'online',
            'lastActive',
            'unreadByCustomer',
            'unreadByHost',
            'lastMessage',
            'lastUpdated',
            'messages',
        ]

    def get_lastUpdated(self, obj):
        return obj.last_updated.isoformat() if obj.last_updated else ''


class UserFeedbackSerializer(serializers.ModelSerializer):
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)

    class Meta:
        model = UserFeedback
        fields = ['id', 'category', 'name', 'email', 'phone', 'subject', 'message', 'createdAt']
        read_only_fields = ['id', 'createdAt']
