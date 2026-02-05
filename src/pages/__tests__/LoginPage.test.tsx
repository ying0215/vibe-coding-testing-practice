import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { LoginPage } from '../LoginPage';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import { MemoryRouter } from 'react-router-dom';

// Mocks
const mockNavigate = vi.fn();

// Mock react-router-dom specific hooks
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockNavigate,
    };
});

// Mock AuthContext
const mockLogin = vi.fn();
const mockClearAuthExpiredMessage = vi.fn();

vi.mock('../../context/AuthContext', () => ({
    useAuth: vi.fn(),
    AuthProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

describe('LoginPage', () => {
    const defaultAuthContext = {
        isAuthenticated: false,
        login: mockLogin,
        authExpiredMessage: null,
        clearAuthExpiredMessage: mockClearAuthExpiredMessage,
        isLoading: false,
        user: null,
        token: null,
        logout: vi.fn(),
        checkAuth: vi.fn(),
    };

    beforeEach(() => {
        vi.clearAllMocks();
        // Reset default mock implementation
        (useAuth as any).mockReturnValue(defaultAuthContext);
    });

    describe('【前端元素】檢查登入頁面基本元素', () => {
        it('顯示「歡迎回來」標題、Email 輸入框、密碼輸入框、「登入」按鈕', () => {
            render(
                <MemoryRouter>
                    <LoginPage />
                </MemoryRouter>
            );

            expect(screen.getByText('歡迎回來')).toBeInTheDocument();
            expect(screen.getByLabelText('電子郵件')).toBeInTheDocument();
            expect(screen.getByLabelText('密碼')).toBeInTheDocument();
            expect(screen.getByRole('button', { name: '登入' })).toBeInTheDocument();
        });
    });

    describe('【前端元素】檢查測試帳號提示 (無 API URL 時)', () => {
        it('顯示 footer 提示「測試帳號：任意 email 格式...」', () => {
            // Mock import.meta.env.VITE_API_URL to be empty
            vi.stubEnv('VITE_API_URL', '');

            render(
                <MemoryRouter>
                    <LoginPage />
                </MemoryRouter>
            );

            expect(screen.getByText(/測試帳號：任意 email 格式/)).toBeInTheDocument();
        });
    });

    describe('【function 邏輯】驗證 Email 格式 - 無效', () => {
        it('Email 欄位下方顯示錯誤訊息「請輸入有效的 Email 格式」', () => {
            render(
                <MemoryRouter>
                    <LoginPage />
                </MemoryRouter>
            );

            const emailInput = screen.getByLabelText('電子郵件');
            const submitButton = screen.getByRole('button', { name: '登入' });

            fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
            fireEvent.click(submitButton);

            expect(screen.getByText('請輸入有效的 Email 格式')).toBeInTheDocument();
            expect(mockLogin).not.toHaveBeenCalled();
        });
    });

    describe('【function 邏輯】驗證密碼格式 - 長度不足', () => {
        it('密碼欄位下方顯示錯誤訊息「密碼必須至少 8 個字元」', () => {
            render(
                <MemoryRouter>
                    <LoginPage />
                </MemoryRouter>
            );

            const emailInput = screen.getByLabelText('電子郵件');
            const passwordInput = screen.getByLabelText('密碼');
            const submitButton = screen.getByRole('button', { name: '登入' });

            fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
            fireEvent.change(passwordInput, { target: { value: '123' } });
            fireEvent.click(submitButton);

            expect(screen.getByText('密碼必須至少 8 個字元')).toBeInTheDocument();
            expect(mockLogin).not.toHaveBeenCalled();
        });
    });

    describe('【function 邏輯】驗證密碼格式 - 缺少英數組合', () => {
        it('密碼欄位下方顯示錯誤訊息「密碼必須包含英文字母和數字」', () => {
            render(
                <MemoryRouter>
                    <LoginPage />
                </MemoryRouter>
            );

            const emailInput = screen.getByLabelText('電子郵件');
            const passwordInput = screen.getByLabelText('密碼');
            const submitButton = screen.getByRole('button', { name: '登入' });

            fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
            fireEvent.change(passwordInput, { target: { value: '12345678' } }); // Only numbers
            fireEvent.click(submitButton);

            expect(screen.getByText('密碼必須包含英文字母和數字，jsafis')).toBeInTheDocument();
            expect(mockLogin).not.toHaveBeenCalled();
        });
    });

    describe('【Mock API】登入成功流程', () => {
        it('按鈕顯示 Loading 狀態，API 成功後導向至 /dashboard', async () => {
            // Mock login implementation to allow verifying loading state
            mockLogin.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));

            render(
                <MemoryRouter>
                    <LoginPage />
                </MemoryRouter>
            );

            const emailInput = screen.getByLabelText('電子郵件');
            const passwordInput = screen.getByLabelText('密碼');
            const submitButton = screen.getByRole('button', { name: '登入' });

            fireEvent.change(emailInput, { target: { value: 'valid@example.com' } });
            fireEvent.change(passwordInput, { target: { value: 'validPass123' } });
            fireEvent.click(submitButton);

            // Check loading state
            expect(screen.getByText('登入中...')).toBeInTheDocument();
            expect(submitButton).toBeDisabled();

            // Wait for login to complete
            await waitFor(() => {
                expect(mockLogin).toHaveBeenCalledWith('valid@example.com', 'validPass123');
            });

            await waitFor(() => {
                expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true });
            });
        });
    });

    describe('【Mock API】登入失敗流程', () => {
        it('Loading 狀態結束，頂部顯示錯誤 Banner "⚠️ 登入失敗"', async () => {
            const errorResponse = {
                response: {
                    data: {
                        message: '登入失敗'
                    }
                }
            };
            mockLogin.mockRejectedValue(errorResponse);

            render(
                <MemoryRouter>
                    <LoginPage />
                </MemoryRouter>
            );

            const emailInput = screen.getByLabelText('電子郵件');
            const passwordInput = screen.getByLabelText('密碼');
            const submitButton = screen.getByRole('button', { name: '登入' });

            fireEvent.change(emailInput, { target: { value: 'valid@example.com' } });
            fireEvent.change(passwordInput, { target: { value: 'validPass123' } });
            fireEvent.click(submitButton);

            // Wait for error message
            await waitFor(() => {
                expect(screen.getByText('登入失敗')).toBeInTheDocument();
            });

            // Button should be enabled again (loading finished)
            expect(screen.getByRole('button', { name: '登入' })).not.toBeDisabled();
        });
    });

    describe('【驗證權限】已登入狀態導向', () => {
        it('自動導向至 /dashboard', () => {
            (useAuth as any).mockReturnValue({
                ...defaultAuthContext,
                isAuthenticated: true,
            });

            render(
                <MemoryRouter>
                    <LoginPage />
                </MemoryRouter>
            );

            expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true });
        });
    });

    describe('【驗證權限】顯示 Auth Expired 訊息', () => {
        it('進入頁面後顯示錯誤 Banner "連線逾時"，並調用 clearAuthExpiredMessage', () => {
            (useAuth as any).mockReturnValue({
                ...defaultAuthContext,
                authExpiredMessage: '連線逾時',
            });

            render(
                <MemoryRouter>
                    <LoginPage />
                </MemoryRouter>
            );

            expect(screen.getByText('連線逾時')).toBeInTheDocument();
            expect(mockClearAuthExpiredMessage).toHaveBeenCalled();
        });
    });
});
