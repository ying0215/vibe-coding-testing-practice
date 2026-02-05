import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AdminPage } from '../AdminPage';
import { useAuth } from '../../context/AuthContext';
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
const mockLogout = vi.fn();

vi.mock('../../context/AuthContext', () => ({
    useAuth: vi.fn(),
}));

describe('AdminPage', () => {
    const defaultUser = {
        username: 'admin',
        role: 'admin',
        id: '1',
        email: 'admin@example.com'
    };

    const defaultAuthContext = {
        user: defaultUser,
        logout: mockLogout,
    };

    beforeEach(() => {
        vi.clearAllMocks();
        (useAuth as any).mockReturnValue(defaultAuthContext);
    });

    describe('【前端元素】驗證 AdminPage 頁面元素渲染', () => {
        it('標題顯示 "🛠️ 管理後台"、顯示 "← 返回" 連結、顯示 "登出" 按鈕、角色標籤顯示 "管理員"、顯示 "管理員專屬頁面" 卡片', () => {
            render(
                <MemoryRouter>
                    <AdminPage />
                </MemoryRouter>
            );

            expect(screen.getByText('🛠️ 管理後台')).toBeInTheDocument();
            expect(screen.getByText('← 返回')).toBeInTheDocument();
            expect(screen.getByText('登出')).toBeInTheDocument();
            expect(screen.getByText('管理員')).toBeInTheDocument();
            expect(screen.getByText('管理員專屬頁面')).toBeInTheDocument();
        });
    });

    describe('【function 邏輯】驗證登出功能', () => {
        it('呼叫 logout 函數，導航至 /login 頁面', () => {
            render(
                <MemoryRouter>
                    <AdminPage />
                </MemoryRouter>
            );

            const logoutButton = screen.getByText('登出');
            fireEvent.click(logoutButton);

            expect(mockLogout).toHaveBeenCalled();
            expect(mockNavigate).toHaveBeenCalledWith('/login', { replace: true, state: null });
        });
    });

    describe('【前端元素】驗證返回連結功能', () => {
        it('href (或 to prop) 指向 /dashboard', () => {
            render(
                <MemoryRouter>
                    <AdminPage />
                </MemoryRouter>
            );

            const backLink = screen.getByText('← 返回');
            expect(backLink).toHaveAttribute('href', '/dashboard');
        });
    });
});
