from django.contrib.auth.models import AbstractUser, UserManager
from django.db import models


class CustomUserManager(UserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('The Email field must be set.')
        email = self.normalize_email(email).lower()
        username = extra_fields.pop('username', None) or email
        extra_fields.setdefault('name', username.split('@')[0].title())
        user = self.model(email=email, username=username, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('role', 'Admin')
        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')
        return self.create_user(email, password, **extra_fields)


class User(AbstractUser):
    ROLE_CUSTOMER = 'Customer'
    ROLE_COOK = 'Home Cook'
    ROLE_OWNER = 'Property Owner'
    ROLE_ADMIN = 'Admin'

    ROLE_CHOICES = [
        (ROLE_CUSTOMER, 'Customer'),
        (ROLE_COOK, 'Home Cook'),
        (ROLE_OWNER, 'Property Owner'),
        (ROLE_ADMIN, 'Admin'),
    ]

    email = models.EmailField(unique=True)
    name = models.CharField(max_length=150)
    phone = models.CharField(max_length=30, blank=True, default='')
    role = models.CharField(max_length=30, choices=ROLE_CHOICES, default=ROLE_CUSTOMER)
    bio = models.TextField(blank=True, default='')
    kitchen_name = models.CharField(max_length=150, blank=True, default='')
    business_name = models.CharField(max_length=150, blank=True, default='')
    location = models.CharField(max_length=200, blank=True, default='')

    objects = CustomUserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username', 'name']

    def save(self, *args, **kwargs):
        if self.email:
            self.email = self.email.strip().lower()
        if not self.username and self.email:
            self.username = self.email
        if self.is_superuser:
            self.is_staff = True
            self.role = self.ROLE_ADMIN
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.name} ({self.email} - {self.role})'
