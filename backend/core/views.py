from django.contrib.auth import get_user_model
from django.db.models import Q
from django.utils import timezone
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import ChatConversation, ChatMessage, FoodItem, FoodOrder, Stay, StayBooking
from .serializers import (
    ChatConversationSerializer,
    ChatMessageSerializer,
    FoodItemSerializer,
    FoodOrderSerializer,
    StayBookingSerializer,
    StaySerializer,
)

User = get_user_model()


def _is_admin(user) -> bool:
    return bool(user and user.is_authenticated and (user.role == 'Admin' or user.is_superuser))


class HealthView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response({'status': 'ok', 'service': 'staybite-api'})


class StayListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get(self, request):
        stays = Stay.objects.all()
        return Response(StaySerializer(stays, many=True).data)

    def post(self, request):
        if not (_is_admin(request.user) or request.user.role == 'Property Owner'):
            return Response(
                {'detail': 'Only Property Owners or Admins can list accommodations.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        data = request.data
        rent = int(data.get('rent') or 0)
        if not data.get('name') or not data.get('location') or rent <= 0:
            return Response(
                {'detail': 'Name, location, and valid monthly rent are required.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        owner_data = data.get('owner') or {}
        stay = Stay.objects.create(
            name=str(data.get('name')).strip(),
            location=str(data.get('location')).strip(),
            city=str(data.get('city') or 'Bangalore').strip(),
            rent=rent,
            deposit=int(data.get('deposit') or rent * 2),
            type=str(data.get('type') or 'PG').strip(),
            gender=str(data.get('gender') or 'Any').strip(),
            image=str(data.get('image') or '').strip(),
            images=data.get('images') or ([data['image']] if data.get('image') else []),
            description=str(data.get('description') or '').strip(),
            facilities=data.get('facilities') or [],
            room_details=str(data.get('roomDetails') or '').strip(),
            house_rules=data.get('houseRules') or [],
            availability=str(data.get('availability') or 'Available Now').strip(),
            owner_user=request.user,
            owner_name=owner_data.get('name') or request.user.name,
            owner_phone=owner_data.get('phone') or request.user.phone,
            owner_email=request.user.email,
        )
        return Response(StaySerializer(stay).data, status=status.HTTP_201_CREATED)


class StayDetailView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def _get_object(self, code):
        try:
            return Stay.objects.get(code=code)
        except Stay.DoesNotExist:
            return None

    def get(self, request, code):
        stay = self._get_object(code)
        if not stay:
            return Response({'detail': 'Stay not found.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(StaySerializer(stay).data)

    def patch(self, request, code):
        stay = self._get_object(code)
        if not stay:
            return Response({'detail': 'Stay not found.'}, status=status.HTTP_404_NOT_FOUND)

        if not (_is_admin(request.user) or stay.owner_email.lower() == request.user.email.lower()):
            return Response({'detail': 'Not authorized to update this property.'}, status=status.HTTP_403_FORBIDDEN)

        data = request.data
        field_map = {
            'name': 'name',
            'location': 'location',
            'city': 'city',
            'type': 'type',
            'gender': 'gender',
            'image': 'image',
            'images': 'images',
            'description': 'description',
            'facilities': 'facilities',
            'roomDetails': 'room_details',
            'houseRules': 'house_rules',
            'availability': 'availability',
        }
        for json_key, model_field in field_map.items():
            if json_key in data:
                setattr(stay, model_field, data[json_key])
        if 'rent' in data:
            stay.rent = int(data['rent'])
        if 'deposit' in data and data['deposit'] not in ('', None):
            stay.deposit = int(data['deposit'])
        stay.save()
        return Response(StaySerializer(stay).data)

    def delete(self, request, code):
        stay = self._get_object(code)
        if not stay:
            return Response({'detail': 'Stay not found.'}, status=status.HTTP_404_NOT_FOUND)

        if not (_is_admin(request.user) or stay.owner_email.lower() == request.user.email.lower()):
            return Response({'detail': 'Not authorized to delete this property.'}, status=status.HTTP_403_FORBIDDEN)

        stay.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class FoodListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get(self, request):
        foods = FoodItem.objects.all()
        return Response(FoodItemSerializer(foods, many=True).data)

    def post(self, request):
        if not (_is_admin(request.user) or request.user.role == 'Home Cook'):
            return Response(
                {'detail': 'Only Home Cooks or Admins can add dishes.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        data = request.data
        price = int(data.get('price') or 0)
        if not data.get('name') or price <= 0:
            return Response(
                {'detail': 'Dish name and valid price are required.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        cook_data = data.get('cook') or {}
        food = FoodItem.objects.create(
            name=str(data.get('name')).strip(),
            price=price,
            category=str(data.get('category') or 'Lunch').strip(),
            food_type=str(data.get('foodType') or 'Vegetarian').strip(),
            image=str(data.get('image') or '').strip(),
            description=str(data.get('description') or '').strip(),
            ingredients=data.get('ingredients') or [],
            available_quantity=int(data.get('availableQuantity') or 10),
            delivery_info=str(data.get('deliveryInfo') or 'Fresh homemade delivery within 30-45 mins.').strip(),
            cook_user=request.user,
            cook_name=cook_data.get('name') or request.user.name,
            cook_phone=cook_data.get('phone') or request.user.phone,
            cook_email=request.user.email,
            cook_location=cook_data.get('location') or request.user.location or 'Bangalore',
        )
        return Response(FoodItemSerializer(food).data, status=status.HTTP_201_CREATED)


class FoodDetailView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def _get_object(self, code):
        try:
            return FoodItem.objects.get(code=code)
        except FoodItem.DoesNotExist:
            return None

    def get(self, request, code):
        food = self._get_object(code)
        if not food:
            return Response({'detail': 'Dish not found.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(FoodItemSerializer(food).data)

    def patch(self, request, code):
        food = self._get_object(code)
        if not food:
            return Response({'detail': 'Dish not found.'}, status=status.HTTP_404_NOT_FOUND)

        if not (_is_admin(request.user) or food.cook_email.lower() == request.user.email.lower()):
            return Response({'detail': 'Not authorized to update this dish.'}, status=status.HTTP_403_FORBIDDEN)

        data = request.data
        field_map = {
            'name': 'name',
            'category': 'category',
            'foodType': 'food_type',
            'image': 'image',
            'description': 'description',
            'ingredients': 'ingredients',
            'deliveryInfo': 'delivery_info',
        }
        for json_key, model_field in field_map.items():
            if json_key in data:
                setattr(food, model_field, data[json_key])
        if 'price' in data:
            food.price = int(data['price'])
        if 'availableQuantity' in data:
            food.available_quantity = int(data['availableQuantity'])
        food.save()
        return Response(FoodItemSerializer(food).data)

    def delete(self, request, code):
        food = self._get_object(code)
        if not food:
            return Response({'detail': 'Dish not found.'}, status=status.HTTP_404_NOT_FOUND)

        if not (_is_admin(request.user) or food.cook_email.lower() == request.user.email.lower()):
            return Response({'detail': 'Not authorized to delete this dish.'}, status=status.HTTP_403_FORBIDDEN)

        food.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class StayBookingListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        if _is_admin(user):
            qs = StayBooking.objects.all()
        elif user.role == 'Property Owner':
            qs = StayBooking.objects.filter(
                Q(owner_email__iexact=user.email) | Q(customer_email__iexact=user.email)
            )
        else:
            qs = StayBooking.objects.filter(customer_email__iexact=user.email)
        return Response(StayBookingSerializer(qs, many=True).data)

    def post(self, request):
        data = request.data
        stay_code = data.get('stayId')
        try:
            stay = Stay.objects.get(code=stay_code)
        except Stay.DoesNotExist:
            return Response({'detail': 'Selected property was not found.'}, status=status.HTTP_404_NOT_FOUND)

        customer_name = str(data.get('customerName') or request.user.name).strip()
        customer_phone = str(data.get('customerPhone') or request.user.phone).strip()
        check_in_date = str(data.get('checkInDate') or '').strip()
        duration = str(data.get('duration') or '6 Months').strip()
        occupants = int(data.get('occupants') or 1)
        special_requests = str(data.get('specialRequests') or 'None').strip() or 'None'

        if not check_in_date or not customer_phone:
            return Response(
                {'detail': 'Check-in date and contact phone are required.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        booking = StayBooking.objects.create(
            stay=stay,
            stay_code=stay.code,
            stay_name=stay.name,
            location=stay.location,
            rent=stay.rent,
            deposit=stay.deposit or stay.rent * 2,
            check_in_date=check_in_date,
            duration=duration,
            occupants=occupants,
            special_requests=special_requests,
            status='Pending',
            customer_user=request.user,
            customer_name=customer_name,
            customer_email=request.user.email,
            customer_phone=customer_phone,
            owner_email=stay.owner_email,
        )
        return Response(StayBookingSerializer(booking).data, status=status.HTTP_201_CREATED)


class StayBookingStatusView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, code):
        try:
            booking = StayBooking.objects.get(code=code)
        except StayBooking.DoesNotExist:
            return Response({'detail': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)

        new_status = request.data.get('status')
        user = request.user
        is_owner = booking.owner_email.lower() == user.email.lower()
        is_customer = booking.customer_email.lower() == user.email.lower()

        if _is_admin(user) or is_owner:
            if new_status not in ('Accepted', 'Rejected', 'Cancelled', 'Pending'):
                return Response({'detail': 'Invalid booking status.'}, status=status.HTTP_400_BAD_REQUEST)
        elif is_customer and new_status == 'Cancelled':
            pass
        else:
            return Response({'detail': 'Not authorized to update this booking.'}, status=status.HTTP_403_FORBIDDEN)

        booking.status = new_status
        booking.save(update_fields=['status'])
        return Response(StayBookingSerializer(booking).data)


class FoodOrderListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        if _is_admin(user):
            qs = FoodOrder.objects.all()
        elif user.role == 'Home Cook':
            qs = FoodOrder.objects.filter(
                Q(cook_email__iexact=user.email) | Q(customer_email__iexact=user.email)
            )
        else:
            qs = FoodOrder.objects.filter(customer_email__iexact=user.email)
        return Response(FoodOrderSerializer(qs, many=True).data)

    def post(self, request):
        data = request.data
        raw_items = data.get('items') or []
        if not raw_items:
            return Response({'detail': 'Order must include at least one item.'}, status=status.HTTP_400_BAD_REQUEST)

        verified_items = []
        subtotal = 0
        primary_cook_email = ''

        for entry in raw_items:
            food_code = entry.get('foodId')
            qty = max(1, int(entry.get('quantity') or 1))
            try:
                food = FoodItem.objects.get(code=food_code)
            except FoodItem.DoesNotExist:
                return Response({'detail': f'Dish "{food_code}" no longer exists.'}, status=status.HTTP_404_NOT_FOUND)

            if not primary_cook_email:
                primary_cook_email = food.cook_email

            subtotal += food.price * qty
            verified_items.append({
                'foodId': food.code,
                'name': food.name,
                'price': food.price,
                'quantity': qty,
                'image': food.image,
                'foodType': food.food_type,
                'cookName': food.cook_name,
                'cookEmail': food.cook_email,
            })

        delivery_type = str(data.get('deliveryType') or 'Home Delivery')
        delivery_charge = 0 if delivery_type == 'Self Pickup' or subtotal >= 300 else 30
        packaging_fee = 15 if subtotal > 0 else 0
        total_amount = subtotal + delivery_charge + packaging_fee

        order = FoodOrder.objects.create(
            items=verified_items,
            subtotal=subtotal,
            delivery_charge=delivery_charge,
            packaging_fee=packaging_fee,
            total_amount=total_amount,
            delivery_type=delivery_type,
            address=str(data.get('address') or '').strip(),
            contact_number=str(data.get('contactNumber') or request.user.phone).strip(),
            time_slot=str(data.get('timeSlot') or 'As soon as ready (30-45 mins)').strip(),
            notes=str(data.get('notes') or '').strip(),
            status='Pending',
            cook_email=primary_cook_email,
            customer_user=request.user,
            customer_name=str(data.get('customerName') or request.user.name).strip(),
            customer_email=request.user.email,
        )
        return Response(FoodOrderSerializer(order).data, status=status.HTTP_201_CREATED)


class FoodOrderStatusView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, code):
        try:
            order = FoodOrder.objects.get(code=code)
        except FoodOrder.DoesNotExist:
            return Response({'detail': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

        new_status = request.data.get('status')
        user = request.user
        is_cook = order.cook_email.lower() == user.email.lower()
        is_customer = order.customer_email.lower() == user.email.lower()

        allowed_statuses = (
            'Pending',
            'Accepted',
            'Preparing',
            'Ready for Delivery',
            'Delivered',
            'Rejected',
            'Cancelled',
        )
        if _is_admin(user) or is_cook:
            if new_status not in allowed_statuses:
                return Response({'detail': 'Invalid order status.'}, status=status.HTTP_400_BAD_REQUEST)
        elif is_customer and new_status == 'Cancelled' and order.status == 'Pending':
            pass
        else:
            return Response({'detail': 'Not authorized to update this order.'}, status=status.HTTP_403_FORBIDDEN)

        order.status = new_status
        order.save(update_fields=['status'])
        return Response(FoodOrderSerializer(order).data)


class VerifiedHostsListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        cooks = User.objects.filter(role='Home Cook', is_active=True)
        hosts = []
        seen_emails = set()
        for cook in cooks:
            seen_emails.add(cook.email.lower())
            dishes = FoodItem.objects.filter(cook_email__iexact=cook.email)
            specialties = ', '.join(dishes.values_list('name', flat=True)[:3]) or 'Homestyle Meals'
            hosts.append({
                'name': cook.name,
                'email': cook.email,
                'kitchenName': cook.kitchen_name or f"{cook.name}'s Home Kitchen",
                'location': cook.location or 'Bangalore',
                'rating': 4.9,
                'ordersFulfilled': 150,
                'online': True,
                'lastActive': 'Online now',
                'specialties': specialties,
                'phone': cook.phone,
            })

        # Include any additional cooks referenced in FoodItem table
        for food in FoodItem.objects.exclude(cook_email=''):
            email_lower = food.cook_email.lower()
            if email_lower not in seen_emails:
                seen_emails.add(email_lower)
                hosts.append({
                    'name': food.cook_name or 'Home Cook',
                    'email': food.cook_email,
                    'kitchenName': f"{food.cook_name or 'Home Cook'}'s Kitchen",
                    'location': food.cook_location or 'Bangalore',
                    'rating': food.cook_rating,
                    'ordersFulfilled': food.cook_orders_fulfilled,
                    'online': True,
                    'lastActive': 'Online now',
                    'specialties': food.name,
                    'phone': food.cook_phone,
                })

        return Response(hosts)


class ChatListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        if user.role == 'Property Owner':
            return Response([], status=status.HTTP_200_OK)
        if _is_admin(user):
            qs = ChatConversation.objects.all()
        else:
            qs = ChatConversation.objects.filter(
                Q(customer_email__iexact=user.email) | Q(host_email__iexact=user.email)
            )
        return Response(ChatConversationSerializer(qs, many=True).data)


class ChatStartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user = request.user
        if user.role == 'Property Owner':
            return Response(
                {'detail': 'Property Owner accounts cannot access food host chat.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        data = request.data
        host_email = str(data.get('hostEmail') or '').strip().lower()
        host_name = str(data.get('hostName') or 'Food Host').strip()
        food_item = data.get('foodItem')
        order_id = data.get('orderId')

        if not host_email:
            return Response({'detail': 'hostEmail is required.'}, status=status.HTTP_400_BAD_REQUEST)

        conv = ChatConversation.objects.filter(
            type='host',
            host_email__iexact=host_email,
            customer_email__iexact=user.email,
        ).first()

        now_str = timezone.localtime().strftime('%I:%M %p')
        if not conv:
            conv = ChatConversation.objects.create(
                type='host',
                title=host_name,
                host_name=host_name,
                host_email=host_email,
                customer_name=user.name,
                customer_email=user.email,
                food_item=food_item,
                order_id=order_id,
                online=True,
                last_active='Online now',
                unread_by_customer=0,
                unread_by_host=1,
                last_message=(
                    f"Inquiry regarding {food_item['name']}"
                    if isinstance(food_item, dict) and food_item.get('name')
                    else 'Started conversation with food host'
                ),
            )
            ChatMessage.objects.create(
                conversation=conv,
                sender_type='system',
                sender_name='StayBite',
                text=f'Private conversation started with {host_name}. Ask about food availability, ingredients, spice customization, or order timing.',
                timestamp=now_str,
                food_context=(
                    f"{food_item['name']} (₹{food_item.get('price', '')})"
                    if isinstance(food_item, dict) and food_item.get('name')
                    else None
                ),
            )
        elif food_item:
            conv.food_item = food_item
            conv.save(update_fields=['food_item', 'last_updated'])

        return Response(ChatConversationSerializer(conv).data, status=status.HTTP_200_OK)


class ChatSendMessageView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, code):
        try:
            conv = ChatConversation.objects.get(code=code)
        except ChatConversation.DoesNotExist:
            return Response({'detail': 'Conversation not found.'}, status=status.HTTP_404_NOT_FOUND)

        user = request.user
        is_customer = conv.customer_email.lower() == user.email.lower()
        is_host = conv.host_email.lower() == user.email.lower()
        if not (_is_admin(user) or is_customer or is_host):
            return Response({'detail': 'Not authorized in this conversation.'}, status=status.HTTP_403_FORBIDDEN)

        text = str(request.data.get('text') or '').strip()
        if not text:
            return Response({'detail': 'Message text cannot be empty.'}, status=status.HTTP_400_BAD_REQUEST)

        requested_type = request.data.get('senderType')
        if requested_type == 'host' and (is_host or _is_admin(user)):
            sender_type = 'host'
        else:
            sender_type = 'host' if (is_host and not is_customer) else 'customer'

        now_str = timezone.localtime().strftime('%I:%M %p')
        msg = ChatMessage.objects.create(
            conversation=conv,
            sender_type=sender_type,
            sender_name=user.name,
            text=text,
            timestamp=now_str,
            food_context=request.data.get('foodContext'),
        )

        conv.last_message = text
        if sender_type == 'customer':
            conv.unread_by_host += 1
        else:
            conv.unread_by_customer += 1
        conv.save()

        return Response(
            {
                'message': ChatMessageSerializer(msg).data,
                'conversation': ChatConversationSerializer(conv).data,
            },
            status=status.HTTP_201_CREATED,
        )


class ChatMarkReadView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, code):
        try:
            conv = ChatConversation.objects.get(code=code)
        except ChatConversation.DoesNotExist:
            return Response({'detail': 'Conversation not found.'}, status=status.HTTP_404_NOT_FOUND)

        user = request.user
        if not (
            _is_admin(user)
            or conv.customer_email.lower() == user.email.lower()
            or conv.host_email.lower() == user.email.lower()
        ):
            return Response({'detail': 'Not authorized.'}, status=status.HTTP_403_FORBIDDEN)

        reader_type = request.data.get('readerType', 'customer')
        if reader_type == 'host':
            conv.unread_by_host = 0
        else:
            conv.unread_by_customer = 0
        conv.save(update_fields=['unread_by_customer', 'unread_by_host'])
        return Response({'status': 'ok'})
