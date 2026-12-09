from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from core.models import FoodItem, FoodOrder, Stay, StayBooking, UserFeedback

User = get_user_model()


class StayBiteApiTests(APITestCase):
    def setUp(self):
        call_command('seed_staybite')
        self.customer = User.objects.create_user(
            email='cust@example.com',
            name='Test Customer',
            phone='+91 9876500001',
            password='StrongPass123!',
            role='Customer',
        )
        self.cook = User.objects.create_user(
            email='chef@example.com',
            name='Chef Meera',
            phone='+91 9876500002',
            password='StrongPass123!',
            role='Home Cook',
            location='Indiranagar, Bangalore',
        )
        self.owner = User.objects.create_user(
            email='host@example.com',
            name='Owner Vikram',
            phone='+91 9876500003',
            password='StrongPass123!',
            role='Property Owner',
        )
        self.admin = User.objects.create_superuser(
            email='super@example.com',
            username='superadmin',
            name='Super Admin',
            password='AdminStrongPass123!',
        )

    def _auth(self, email, password, role=''):
        res = self.client.post(
            '/api/auth/login/',
            {'email': email, 'password': password, 'role': role},
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        token = res.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        return res.data

    def test_register_hashes_password_and_forbids_admin_role(self):
        res = self.client.post(
            '/api/auth/register/',
            {
                'name': 'Intruder',
                'email': 'intruder@example.com',
                'phone': '+91 9999999999',
                'password': 'Password123!',
                'role': 'Admin',
            },
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

        ok = self.client.post(
            '/api/auth/register/',
            {
                'name': 'Priya',
                'email': 'priya@example.com',
                'phone': '+91 9888877777',
                'password': 'Password123!',
                'role': 'Customer',
            },
            format='json',
        )
        self.assertEqual(ok.status_code, status.HTTP_201_CREATED)
        user = User.objects.get(email='priya@example.com')
        self.assertNotEqual(user.password, 'Password123!')
        self.assertTrue(user.check_password('Password123!'))

        for role, email in (('Home Cook', 'newcook@example.com'), ('Property Owner', 'newowner@example.com')):
            role_res = self.client.post(
                '/api/auth/register/',
                {
                    'name': f'Test {role}',
                    'email': email,
                    'phone': '+91 9888877778',
                    'password': 'Password123!',
                    'role': role,
                },
                format='json',
            )
            self.assertEqual(role_res.status_code, status.HTTP_201_CREATED)
            self.assertEqual(role_res.data['user']['role'], role)

    def test_owner_can_create_stay_and_customer_can_book(self):
        self._auth('host@example.com', 'StrongPass123!', 'Property Owner')
        stay_res = self.client.post(
            '/api/stays/',
            {
                'name': 'Skyline Studio PG',
                'location': 'Koramangala',
                'city': 'Bangalore',
                'rent': 9000,
                'type': 'PG',
                'gender': 'Any',
                'description': 'Clean studio rooms',
            },
            format='json',
        )
        self.assertEqual(stay_res.status_code, status.HTTP_201_CREATED)
        stay_id = stay_res.data['id']

        self._auth('cust@example.com', 'StrongPass123!', 'Customer')
        bk_res = self.client.post(
            '/api/bookings/',
            {
                'stayId': stay_id,
                'checkInDate': (timezone.localdate() + timedelta(days=1)).isoformat(),
                'duration': '6 Months',
                'occupants': 1,
                'customerPhone': '+91 9876500001',
            },
            format='json',
        )
        self.assertEqual(bk_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(bk_res.data['status'], 'Pending')

        self._auth('host@example.com', 'StrongPass123!', 'Property Owner')
        patch_res = self.client.patch(
            f"/api/bookings/{bk_res.data['id']}/status/",
            {'status': 'Accepted'},
            format='json',
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data['status'], 'Accepted')

    def test_guest_catalog_is_view_only_and_detail_endpoints_require_login(self):
        stay = Stay.objects.first()
        food = FoodItem.objects.first()

        stays_res = self.client.get('/api/stays/')
        self.assertEqual(stays_res.status_code, status.HTTP_200_OK)
        stay_data = next(item for item in stays_res.data if item['id'] == stay.code)
        self.assertIn('rent', stay_data)
        self.assertNotIn('description', stay_data)
        self.assertNotIn('owner', stay_data)
        self.assertLessEqual(len(stay_data['facilities']), 3)
        self.assertGreaterEqual(stay_data['facilityCount'], len(stay_data['facilities']))

        foods_res = self.client.get('/api/foods/')
        self.assertEqual(foods_res.status_code, status.HTTP_200_OK)
        food_data = next(item for item in foods_res.data if item['id'] == food.code)
        self.assertIn('price', food_data)
        self.assertNotIn('ingredients', food_data)
        self.assertNotIn('availableQuantity', food_data)
        self.assertNotIn('phone', food_data['cook'])
        self.assertNotIn('email', food_data['cook'])
        self.assertLessEqual(len(food_data['description']), 70)

        self.assertEqual(
            self.client.get(f'/api/stays/{stay.code}/').status_code,
            status.HTTP_401_UNAUTHORIZED,
        )
        self.assertEqual(
            self.client.get(f'/api/foods/{food.code}/').status_code,
            status.HTTP_401_UNAUTHORIZED,
        )
        self.assertEqual(self.client.get('/api/hosts/').status_code, status.HTTP_401_UNAUTHORIZED)

        self._auth('cust@example.com', 'StrongPass123!', 'Customer')
        self.assertEqual(
            self.client.get(f'/api/stays/{stay.code}/').status_code,
            status.HTTP_200_OK,
        )
        self.assertEqual(
            self.client.get(f'/api/foods/{food.code}/').status_code,
            status.HTTP_200_OK,
        )
        self.assertEqual(self.client.get('/api/hosts/').status_code, status.HTTP_200_OK)

    def test_stay_booking_rejects_past_dates_and_prevents_active_duplicates(self):
        self._auth('cust@example.com', 'StrongPass123!', 'Customer')
        stay = Stay.objects.first()
        booking_body = {
            'stayId': stay.code,
            'duration': '6 Months',
            'occupants': 1,
            'customerPhone': '+91 9876500001',
        }

        past_booking = self.client.post(
            '/api/bookings/',
            {**booking_body, 'checkInDate': (timezone.localdate() - timedelta(days=1)).isoformat()},
            format='json',
        )
        self.assertEqual(past_booking.status_code, status.HTTP_400_BAD_REQUEST)

        invalid_date = self.client.post(
            '/api/bookings/',
            {**booking_body, 'checkInDate': '2026-02-31'},
            format='json',
        )
        self.assertEqual(invalid_date.status_code, status.HTTP_400_BAD_REQUEST)

        today_booking = self.client.post(
            '/api/bookings/',
            {**booking_body, 'checkInDate': timezone.localdate().isoformat()},
            format='json',
        )
        self.assertEqual(today_booking.status_code, status.HTTP_201_CREATED)

        duplicate_booking = self.client.post(
            '/api/bookings/',
            {**booking_body, 'checkInDate': (timezone.localdate() + timedelta(days=1)).isoformat()},
            format='json',
        )
        self.assertEqual(duplicate_booking.status_code, status.HTTP_400_BAD_REQUEST)

        cancelled_booking = self.client.patch(
            f"/api/bookings/{today_booking.data['id']}/status/",
            {'status': 'Cancelled'},
            format='json',
        )
        self.assertEqual(cancelled_booking.status_code, status.HTTP_200_OK)

        rebooking = self.client.post(
            '/api/bookings/',
            {**booking_body, 'checkInDate': (timezone.localdate() + timedelta(days=1)).isoformat()},
            format='json',
        )
        self.assertEqual(rebooking.status_code, status.HTTP_201_CREATED)

    def test_cook_creates_food_and_customer_places_order_with_server_pricing(self):
        self._auth('chef@example.com', 'StrongPass123!', 'Home Cook')
        food_res = self.client.post(
            '/api/foods/',
            {
                'name': 'Ghar Ka Dal Chawal',
                'price': 110,
                'category': 'Lunch',
                'foodType': 'Vegetarian',
                'description': 'Fresh dal and steamed rice',
                'availableQuantity': 15,
            },
            format='json',
        )
        self.assertEqual(food_res.status_code, status.HTTP_201_CREATED)
        food_id = food_res.data['id']

        self._auth('cust@example.com', 'StrongPass123!', 'Customer')
        order_res = self.client.post(
            '/api/orders/',
            {
                'items': [{'foodId': food_id, 'quantity': 2}],
                'deliveryType': 'Home Delivery',
                'address': 'HSR Sector 2',
                'contactNumber': '+91 9876500001',
                'timeSlot': 'Lunch',
            },
            format='json',
        )
        self.assertEqual(order_res.status_code, status.HTTP_201_CREATED)
        # 2 * 110 = 220 subtotal + 30 delivery + 15 packaging = 265
        self.assertEqual(order_res.data['subtotal'], 220)
        self.assertEqual(order_res.data['totalAmount'], 265)

    def test_property_owner_blocked_from_food_chat(self):
        self._auth('host@example.com', 'StrongPass123!', 'Property Owner')
        res = self.client.post(
            '/api/chats/start/',
            {'hostName': 'Chef Meera', 'hostEmail': 'chef@example.com'},
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_food_chat_requires_accepted_order_and_stops_after_cancellation(self):
        self._auth('chef@example.com', 'StrongPass123!', 'Home Cook')
        food_res = self.client.post(
            '/api/foods/',
            {
                'name': 'Fresh Vegetable Pulao',
                'price': 120,
                'category': 'Lunch',
                'foodType': 'Vegetarian',
                'description': 'Freshly prepared vegetable pulao',
                'availableQuantity': 10,
            },
            format='json',
        )
        self.assertEqual(food_res.status_code, status.HTTP_201_CREATED)

        self._auth('cust@example.com', 'StrongPass123!', 'Customer')
        order_res = self.client.post(
            '/api/orders/',
            {
                'items': [{'foodId': food_res.data['id'], 'quantity': 1}],
                'deliveryType': 'Home Delivery',
                'address': 'Indiranagar',
                'contactNumber': '+91 9876500001',
                'timeSlot': 'Lunch',
            },
            format='json',
        )
        self.assertEqual(order_res.status_code, status.HTTP_201_CREATED)
        order_id = order_res.data['id']

        pending_chat = self.client.post(
            '/api/chats/start/',
            {'orderId': order_id},
            format='json',
        )
        self.assertEqual(pending_chat.status_code, status.HTTP_403_FORBIDDEN)

        self._auth('chef@example.com', 'StrongPass123!', 'Home Cook')
        accepted = self.client.patch(
            f'/api/orders/{order_id}/status/',
            {'status': 'Accepted'},
            format='json',
        )
        self.assertEqual(accepted.status_code, status.HTTP_200_OK)

        self._auth('cust@example.com', 'StrongPass123!', 'Customer')
        chat_res = self.client.post(
            '/api/chats/start/',
            {'orderId': order_id},
            format='json',
        )
        self.assertEqual(chat_res.status_code, status.HTTP_200_OK)
        conversation_id = chat_res.data['id']
        self.assertEqual(
            self.client.get('/api/chats/').data[0]['id'],
            conversation_id,
        )

        self._auth('chef@example.com', 'StrongPass123!', 'Home Cook')
        host_message = self.client.post(
            f'/api/chats/{conversation_id}/messages/',
            {'text': 'Your order is being prepared.'},
            format='json',
        )
        self.assertEqual(host_message.status_code, status.HTTP_201_CREATED)
        self.assertEqual(host_message.data['message']['senderType'], 'host')

        cancelled = self.client.patch(
            f'/api/orders/{order_id}/status/',
            {'status': 'Cancelled'},
            format='json',
        )
        self.assertEqual(cancelled.status_code, status.HTTP_200_OK)

        self._auth('cust@example.com', 'StrongPass123!', 'Customer')
        self.assertEqual(self.client.get('/api/chats/').data, [])
        blocked_message = self.client.post(
            f'/api/chats/{conversation_id}/messages/',
            {'text': 'Is this still active?'},
            format='json',
        )
        self.assertEqual(blocked_message.status_code, status.HTTP_403_FORBIDDEN)

    def test_stay_chat_requires_accepted_booking_and_stops_after_cancellation(self):
        self._auth('host@example.com', 'StrongPass123!', 'Property Owner')
        stay_res = self.client.post(
            '/api/stays/',
            {
                'name': 'Confirmed Chat Test Stay',
                'location': 'Koramangala',
                'city': 'Bangalore',
                'rent': 10000,
                'type': 'PG',
                'gender': 'Any',
                'description': 'A test stay listing',
            },
            format='json',
        )
        self.assertEqual(stay_res.status_code, status.HTTP_201_CREATED)

        self._auth('cust@example.com', 'StrongPass123!', 'Customer')
        booking_res = self.client.post(
            '/api/bookings/',
            {
                'stayId': stay_res.data['id'],
                'checkInDate': (timezone.localdate() + timedelta(days=1)).isoformat(),
                'duration': '6 Months',
                'occupants': 1,
                'customerPhone': '+91 9876500001',
            },
            format='json',
        )
        self.assertEqual(booking_res.status_code, status.HTTP_201_CREATED)
        booking_id = booking_res.data['id']

        pending_chat = self.client.post(
            '/api/chats/start/',
            {'bookingId': booking_id},
            format='json',
        )
        self.assertEqual(pending_chat.status_code, status.HTTP_403_FORBIDDEN)

        self._auth('host@example.com', 'StrongPass123!', 'Property Owner')
        accepted = self.client.patch(
            f'/api/bookings/{booking_id}/status/',
            {'status': 'Accepted'},
            format='json',
        )
        self.assertEqual(accepted.status_code, status.HTTP_200_OK)

        self._auth('cust@example.com', 'StrongPass123!', 'Customer')
        chat_res = self.client.post(
            '/api/chats/start/',
            {'bookingId': booking_id},
            format='json',
        )
        self.assertEqual(chat_res.status_code, status.HTTP_200_OK)
        conversation_id = chat_res.data['id']

        cancelled = self.client.patch(
            f'/api/bookings/{booking_id}/status/',
            {'status': 'Cancelled'},
            format='json',
        )
        self.assertEqual(cancelled.status_code, status.HTTP_200_OK)

        self.assertEqual(self.client.get('/api/chats/').data, [])
        blocked_message = self.client.post(
            f'/api/chats/{conversation_id}/messages/',
            {'text': 'Is this still active?'},
            format='json',
        )
        self.assertEqual(blocked_message.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_endpoints_require_admin_role(self):
        self._auth('cust@example.com', 'StrongPass123!', 'Customer')
        denied = self.client.get('/api/admin/users/')
        self.assertEqual(denied.status_code, status.HTTP_403_FORBIDDEN)

        self._auth('super@example.com', 'AdminStrongPass123!', 'Admin')
        allowed = self.client.get('/api/admin/users/')
        self.assertEqual(allowed.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(allowed.data), 4)
        self.assertTrue(Stay.objects.exists())
        self.assertTrue(FoodItem.objects.exists())

    def test_admin_is_view_delete_only_for_users_and_listings(self):
        stay = Stay.objects.first()
        food = FoodItem.objects.first()
        self._auth('super@example.com', 'AdminStrongPass123!', 'Admin')

        user_edit = self.client.patch(
            f'/api/admin/users/{self.customer.id}/',
            {'name': 'Changed Name'},
            format='json',
        )
        self.assertEqual(user_edit.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)
        profile_edit = self.client.patch(
            '/api/auth/me/',
            {'name': 'Changed Admin Name'},
            format='json',
        )
        self.assertEqual(profile_edit.status_code, status.HTTP_403_FORBIDDEN)
        stay_edit = self.client.patch(
            f'/api/stays/{stay.code}/',
            {'name': 'Changed Stay'},
            format='json',
        )
        self.assertEqual(stay_edit.status_code, status.HTTP_403_FORBIDDEN)
        food_edit = self.client.patch(
            f'/api/foods/{food.code}/',
            {'name': 'Changed Dish'},
            format='json',
        )
        self.assertEqual(food_edit.status_code, status.HTTP_403_FORBIDDEN)

        stay_create = self.client.post(
            '/api/stays/',
            {'name': 'Admin Stay', 'location': 'Bangalore', 'rent': 10000},
            format='json',
        )
        self.assertEqual(stay_create.status_code, status.HTTP_403_FORBIDDEN)
        food_create = self.client.post(
            '/api/foods/',
            {'name': 'Admin Dish', 'price': 100},
            format='json',
        )
        self.assertEqual(food_create.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_can_delete_bookings_and_orders_but_cannot_update_them(self):
        self._auth('host@example.com', 'StrongPass123!', 'Property Owner')
        stay_res = self.client.post(
            '/api/stays/',
            {
                'name': 'Admin Activity Test Stay',
                'location': 'Koramangala',
                'rent': 10000,
            },
            format='json',
        )
        self.assertEqual(stay_res.status_code, status.HTTP_201_CREATED)

        self._auth('cust@example.com', 'StrongPass123!', 'Customer')
        booking_res = self.client.post(
            '/api/bookings/',
            {
                'stayId': stay_res.data['id'],
                'checkInDate': (timezone.localdate() + timedelta(days=1)).isoformat(),
                'duration': '6 Months',
                'occupants': 1,
                'customerPhone': '+91 9876500001',
            },
            format='json',
        )
        self.assertEqual(booking_res.status_code, status.HTTP_201_CREATED)

        self._auth('chef@example.com', 'StrongPass123!', 'Home Cook')
        food_res = self.client.post(
            '/api/foods/',
            {
                'name': 'Admin Activity Test Meal',
                'price': 100,
                'category': 'Lunch',
                'foodType': 'Vegetarian',
            },
            format='json',
        )
        self.assertEqual(food_res.status_code, status.HTTP_201_CREATED)

        self._auth('cust@example.com', 'StrongPass123!', 'Customer')
        order_res = self.client.post(
            '/api/orders/',
            {
                'items': [{'foodId': food_res.data['id'], 'quantity': 1}],
                'deliveryType': 'Home Delivery',
                'address': 'Koramangala',
                'contactNumber': '+91 9876500001',
                'timeSlot': 'Lunch',
            },
            format='json',
        )
        self.assertEqual(order_res.status_code, status.HTTP_201_CREATED)

        self._auth('super@example.com', 'AdminStrongPass123!', 'Admin')
        booking_edit = self.client.patch(
            f"/api/bookings/{booking_res.data['id']}/status/",
            {'status': 'Accepted'},
            format='json',
        )
        self.assertEqual(booking_edit.status_code, status.HTTP_403_FORBIDDEN)
        order_edit = self.client.patch(
            f"/api/orders/{order_res.data['id']}/status/",
            {'status': 'Accepted'},
            format='json',
        )
        self.assertEqual(order_edit.status_code, status.HTTP_403_FORBIDDEN)

        booking_delete = self.client.delete(
            f"/api/admin/bookings/{booking_res.data['id']}/"
        )
        self.assertEqual(booking_delete.status_code, status.HTTP_204_NO_CONTENT)
        order_delete = self.client.delete(
            f"/api/admin/orders/{order_res.data['id']}/"
        )
        self.assertEqual(order_delete.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(StayBooking.objects.filter(code=booking_res.data['id']).exists())
        self.assertFalse(FoodOrder.objects.filter(code=order_res.data['id']).exists())

    def test_feedback_is_saved_and_admin_can_view_and_delete_it(self):
        feedback_res = self.client.post(
            '/api/feedback/',
            {
                'category': 'Complaint',
                'name': 'Test Customer',
                'email': 'feedback@example.com',
                'phone': '+91 9000000000',
                'subject': 'Order issue',
                'message': 'Please review this order issue.',
            },
            format='json',
        )
        self.assertEqual(feedback_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(UserFeedback.objects.count(), 1)
        self.assertNotEqual(self.client.get('/api/feedback/').status_code, status.HTTP_200_OK)

        self._auth('super@example.com', 'AdminStrongPass123!', 'Admin')
        listing = self.client.get('/api/feedback/')
        self.assertEqual(listing.status_code, status.HTTP_200_OK)
        self.assertEqual(listing.data[0]['category'], 'Complaint')
        self.assertEqual(listing.data[0]['message'], 'Please review this order issue.')

        delete = self.client.delete(f"/api/feedback/{feedback_res.data['id']}/")
        self.assertEqual(delete.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(UserFeedback.objects.exists())

    def test_unified_login_works_for_all_roles_without_role_param(self):
        credentials = [
            ('cust@example.com', 'StrongPass123!', 'Customer'),
            ('chef@example.com', 'StrongPass123!', 'Home Cook'),
            ('host@example.com', 'StrongPass123!', 'Property Owner'),
        ]
        for email, password, expected_role in credentials:
            res = self.client.post(
                '/api/auth/login/',
                {'email': email, 'password': password},
                format='json',
            )
            self.assertEqual(res.status_code, status.HTTP_200_OK)
            self.assertEqual(res.data['user']['role'], expected_role)
            self.assertIn('access', res.data)

    def test_admin_login_requires_admin_role_and_normal_login_rejects_admin(self):
        regular_login = self.client.post(
            '/api/auth/login/',
            {'email': 'super@example.com', 'password': 'AdminStrongPass123!'},
            format='json',
        )
        self.assertEqual(regular_login.status_code, status.HTTP_400_BAD_REQUEST)

        customer_on_admin_login = self.client.post(
            '/api/auth/login/',
            {
                'email': 'cust@example.com',
                'password': 'StrongPass123!',
                'role': 'Admin',
            },
            format='json',
        )
        self.assertEqual(customer_on_admin_login.status_code, status.HTTP_400_BAD_REQUEST)

        admin_login = self.client.post(
            '/api/auth/login/',
            {
                'email': 'super@example.com',
                'password': 'AdminStrongPass123!',
                'role': 'Admin',
            },
            format='json',
        )
        self.assertEqual(admin_login.status_code, status.HTTP_200_OK)
        self.assertEqual(admin_login.data['user']['role'], 'Admin')

    def test_health_and_spa_routes_available(self):
        health = self.client.get('/api/health/')
        self.assertEqual(health.status_code, status.HTTP_200_OK)
        self.assertEqual(health.data['status'], 'ok')

        spa = self.client.get('/accommodation')
        self.assertIn(spa.status_code, (status.HTTP_200_OK, status.HTTP_404_NOT_FOUND))
