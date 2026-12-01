import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Phone, Lock } from 'lucide-react';
import { authApi } from '../services/authApi';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { isValidEmail, isValidVietnamesePhone } from '../../../utils/validationHelper';

export const RegisterForm: React.FC = () => {
  const [formData, setFormData] = useState({
    username: '',
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.fullName.trim()) {
      errors.fullName = 'Vui lòng nhập họ và tên';
    }

    if (!formData.username.trim() || formData.username.length < 3) {
      errors.username = 'Tên đăng nhập phải có ít nhất 3 ký tự';
    }

    if (!formData.email.trim() || !isValidEmail(formData.email)) {
      errors.email = 'Địa chỉ email không đúng định dạng';
    }

    // Kiểm tra SĐT thông minh: Nếu bắt đầu bằng 0 -> Kiểm tra chuẩn VN, nếu bằng + -> Kiểm tra quốc tế E.164
    if (formData.phone.trim()) {
      const p = formData.phone.trim();
      if (p.startsWith('0')) {
        if (!isValidVietnamesePhone(p)) {
          errors.phone = 'Số điện thoại Việt Nam phải gồm 10 chữ số hợp lệ (03, 05, 07, 08, 09)';
        }
      } else if (p.startsWith('+')) {
        const digitsOnly = p.slice(1).replace(/\D/g, '');
        if (digitsOnly.length < 8 || digitsOnly.length > 15) {
          errors.phone = 'Số điện thoại quốc tế phải gồm từ 8 đến 15 chữ số';
        }
      } else if (!/^\d{9,12}$/.test(p)) {
        errors.phone = 'Số điện thoại không hợp lệ';
      }
    }

    if (!formData.password || formData.password.length < 6) {
      errors.password = 'Mật khẩu phải có tối thiểu 6 ký tự';
    }

    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Mật khẩu xác nhận không trùng khớp';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError('');

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const res = await authApi.register({
        username: formData.username.trim(),
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phoneNumber: formData.phone.trim() || undefined,
        password: formData.password,
      });

      if (res.success) {
        navigate('/login', { state: { registered: true } });
      } else {
        setGeneralError(res.message || 'Đăng ký không thành công');
      }
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setGeneralError(message || 'Đăng ký thất bại, vui lòng thử lại');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="text-center mb-6">
        <h1 className="text-3xl font-medium text-slate-800">Tạo tài khoản</h1>
        <p className="text-sm text-slate-500 mt-1">Trải nghiệm đặt phòng trực tuyến tiện lợi tại HotelHub</p>
      </div>

      {generalError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
          {generalError}
        </div>
      )}

      <Input
        label="Họ và tên"
        leftIcon={<User className="w-4 h-4" />}
        value={formData.fullName}
        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
        placeholder="Nguyễn Văn A"
        error={fieldErrors.fullName}
        required
      />

      <Input
        label="Tên đăng nhập"
        leftIcon={<User className="w-4 h-4" />}
        value={formData.username}
        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
        placeholder="username123"
        error={fieldErrors.username}
        required
      />

      <Input
        label="Email"
        type="email"
        leftIcon={<Mail className="w-4 h-4" />}
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        placeholder="example@gmail.com"
        error={fieldErrors.email}
        required
      />

      <Input
        label="Số điện thoại (Nội địa hoặc Quốc tế)"
        leftIcon={<Phone className="w-4 h-4" />}
        value={formData.phone}
        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
        placeholder="0912345678 hoặc +84..."
        error={fieldErrors.phone}
        helperText="Hỗ trợ số điện thoại Việt Nam (0...) hoặc quốc tế (+...)"
      />

      <Input
        label="Mật khẩu"
        type="password"
        leftIcon={<Lock className="w-4 h-4" />}
        value={formData.password}
        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
        placeholder="Tối thiểu 6 ký tự"
        error={fieldErrors.password}
        required
      />

      <Input
        label="Xác nhận mật khẩu"
        type="password"
        leftIcon={<Lock className="w-4 h-4" />}
        value={formData.confirmPassword}
        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
        placeholder="Nhập lại mật khẩu"
        error={fieldErrors.confirmPassword}
        required
      />

      <Button type="submit" variant="primary" className="w-full mt-2" isLoading={isLoading}>
        Đăng Ký Tài Khoản
      </Button>

      <div className="text-center text-xs text-slate-500 mt-4">
        Đã có tài khoản?{' '}
        <Link to="/login" className="text-blue-600 font-semibold hover:underline">
          Đăng nhập ngay
        </Link>
      </div>
    </form>
  );
};
