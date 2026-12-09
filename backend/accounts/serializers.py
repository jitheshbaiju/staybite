from django.contrib.auth import authenticate, get_user_model
from rest_framework import serializers

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    kitchenName = serializers.CharField(source='kitchen_name', allow_blank=True, required=False)
    businessName = serializers.CharField(source='business_name', allow_blank=True, required=False)
    createdAt = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'name',
            'email',
            'phone',
            'role',
            'bio',
            'kitchenName',
            'businessName',
            'location',
            'createdAt',
        ]
        read_only_fields = ['id', 'username', 'createdAt']

    def get_createdAt(self, obj):
        return obj.date_joined.strftime('%Y-%m-%d') if obj.date_joined else ''


class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=30, required=False, allow_blank=True, default='')
    password = serializers.CharField(write_only=True, min_length=6)
    role = serializers.ChoiceField(
        choices=[User.ROLE_CUSTOMER, User.ROLE_COOK, User.ROLE_OWNER],
        default=User.ROLE_CUSTOMER,
    )

    def validate_email(self, value):
        cleaned = value.strip().lower()
        if User.objects.filter(email__iexact=cleaned).exists():
            raise serializers.ValidationError('An account with this email already exists. Please log in.')
        return cleaned

    def create(self, validated_data):
        email = validated_data['email']
        base_username = email.split('@')[0]
        username = base_username
        counter = 1
        while User.objects.filter(username__iexact=username).exists():
            username = f'{base_username}{counter}'
            counter += 1

        return User.objects.create_user(
            email=email,
            username=username,
            name=validated_data['name'].strip(),
            phone=validated_data.get('phone', '').strip(),
            password=validated_data['password'],
            role=validated_data.get('role', User.ROLE_CUSTOMER),
        )


class LoginSerializer(serializers.Serializer):
    email = serializers.CharField()
    password = serializers.CharField(write_only=True)
    role = serializers.CharField(required=False, allow_blank=True, default='')

    def validate(self, attrs):
        identifier = attrs.get('email', '').strip()
        password = attrs.get('password', '')
        role = attrs.get('role', '').strip()

        user = authenticate(username=identifier, password=password)
        if not user:
            raise serializers.ValidationError('Invalid email/username or password. Please check your credentials.')

        if role and user.role.lower() != role.lower():
            raise serializers.ValidationError(
                f'Account found, but registered as a "{user.role}". Please select the correct role.'
            )

        attrs['user'] = user
        return attrs


class ProfileUpdateSerializer(serializers.ModelSerializer):
    kitchenName = serializers.CharField(source='kitchen_name', required=False, allow_blank=True)
    businessName = serializers.CharField(source='business_name', required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ['name', 'phone', 'bio', 'kitchenName', 'businessName', 'location']


class AdminUserUpdateSerializer(serializers.ModelSerializer):
    kitchenName = serializers.CharField(source='kitchen_name', required=False, allow_blank=True)
    businessName = serializers.CharField(source='business_name', required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ['name', 'email', 'phone', 'role', 'bio', 'kitchenName', 'businessName', 'location']

    def validate_email(self, value):
        cleaned = value.strip().lower()
        qs = User.objects.filter(email__iexact=cleaned)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError('Another account already uses this email.')
        return cleaned
