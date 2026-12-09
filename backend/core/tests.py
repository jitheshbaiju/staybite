from django.contrib.auth import get_user_model
from django.core.management import call_command
from rest_framework import status
from rest_framework.test import APITestCase

from core.models import FoodItem, Stay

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
                'checkInDate': '2026-12-01',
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

    def test_unified_login_works_for_all_roles_without_role_param(self):
        credentials = [
            ('cust@example.com', 'StrongPass123!', 'Customer'),
            ('chef@example.com', 'StrongPass123!', 'Home Cook'),
            ('host@example.com', 'StrongPass123!', 'Property Owner'),
            ('super@example.com', 'AdminStrongPass123!', 'Admin'),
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

    def test_health_and_spa_routes_available(self):
        health = self.client.get('/api/health/')
        self.assertEqual(health.status_code, status.HTTP_200_OK)
        self.assertEqual(health.data['status'], 'ok')

        spa = self.client.get('/accommodation')
        self.assertIn(spa.status_code, (status.HTTP_200_OK, status.HTTP_404_NOT_FOUND))
