import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DashboardPage } from '../DashboardPage';
import { useAuth } from '../../context/AuthContext';
import { productApi } from '../../api/productApi';
import { MemoryRouter } from 'react-router-dom';

// Mocks
const mockNavigate = vi.fn();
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

// Mock Product API
vi.mock('../../api/productApi', () => ({
    productApi: {
        getProducts: vi.fn(),
    },
}));

describe('DashboardPage', () => {
    const defaultUser = {
        username: 'testuser',
        role: 'user',
        id: '1',
        email: 'test@example.com'
    };

    const defaultAuthContext = {
        user: defaultUser,
        logout: mockLogout,
    };

    beforeEach(() => {
        vi.clearAllMocks();
        (useAuth as any).mockReturnValue(defaultAuthContext);
        // Default mock for products to return empty array to prevent undefined errors in default renders
        (productApi.getProducts as any).mockResolvedValue([]);
    });

    describe('【前端元素】驗證載入中狀態', () => {
        it('顯示 Loading Spinner、顯示文字 "載入商品中..."', async () => {
            // Mock hanging promise to keep loading state
            (productApi.getProducts as any).mockImplementation(() => new Promise(() => { }));

            render(
                <MemoryRouter>
                    <DashboardPage />
                </MemoryRouter>
            );

            expect(screen.getByText('載入商品中...')).toBeInTheDocument();
            // Assuming loading-spinner class exists based on source code
            const spinner = document.querySelector('.loading-spinner');
            expect(spinner).toBeInTheDocument();
        });
    });

    describe('【Mock API】驗證商品列表成功渲染', () => {
        it('Loading 消失、顯示商品卡片、卡片包含名稱 "Product A"、卡片包含價格 "NT$ 100"', async () => {
            const mockProducts = [
                { id: 1, name: 'Product A', price: 100, description: 'Desc A' }
            ];
            (productApi.getProducts as any).mockResolvedValue(mockProducts);

            render(
                <MemoryRouter>
                    <DashboardPage />
                </MemoryRouter>
            );

            await waitFor(() => {
                expect(screen.queryByText('載入商品中...')).not.toBeInTheDocument();
            });

            expect(screen.getByText('Product A')).toBeInTheDocument();
            expect(screen.getByText('NT$ 100')).toBeInTheDocument();
        });
    });

    describe('【Mock API】驗證 API 錯誤處理', () => {
        it('顯示錯誤訊息容器、顯示錯誤文字', async () => {
            const errorMessage = 'API Error';
            (productApi.getProducts as any).mockRejectedValue({
                response: { data: { message: errorMessage } }
            });

            render(
                <MemoryRouter>
                    <DashboardPage />
                </MemoryRouter>
            );

            await waitFor(() => {
                expect(screen.getByText(errorMessage)).toBeInTheDocument();
            });
        });
    });

    describe('【驗證權限】驗證管理員專屬連結顯示', () => {
        it('Header 顯示 "🛠️ 管理後台" 連結', async () => {
            (useAuth as any).mockReturnValue({
                ...defaultAuthContext,
                user: { ...defaultUser, role: 'admin' }
            });

            render(
                <MemoryRouter>
                    <DashboardPage />
                </MemoryRouter>
            );

            await waitFor(() => {
                expect(screen.getByText('🛠️ 管理後台')).toBeInTheDocument();
            });
        });
    });

    describe('【驗證權限】驗證一般用戶不顯示管理員連結', () => {
        it('Header 不顯示 "🛠️ 管理後台" 連結', async () => {
            render(
                <MemoryRouter>
                    <DashboardPage />
                </MemoryRouter>
            );

            await waitFor(() => {
                expect(screen.queryByText('🛠️ 管理後台')).not.toBeInTheDocument();
            });
        });
    });

    describe('【前端元素】驗證用戶資訊顯示', () => {
        it('顯示 "Welcome, testuser 👋"、角色標籤顯示 "一般用戶"、Avatar 顯示 "T"', async () => {
            render(
                <MemoryRouter>
                    <DashboardPage />
                </MemoryRouter>
            );

            // Wait for loading to finish just in case, though not strictly necessary for header
            await waitFor(() => {
                expect(screen.queryByText('載入商品中...')).not.toBeInTheDocument();
            });

            expect(screen.getByText('Welcome, testuser 👋')).toBeInTheDocument();
            expect(screen.getByText('一般用戶')).toBeInTheDocument();
            expect(screen.getByText('T')).toBeInTheDocument();
        });
    });

    describe('【function 邏輯】驗證登出功能', () => {
        it('呼叫 logout 函數，導航至 /login 頁面', async () => {
            render(
                <MemoryRouter>
                    <DashboardPage />
                </MemoryRouter>
            );

            // Wait for initial load to complete to avoid act warning
            await waitFor(() => {
                expect(screen.queryByText('載入商品中...')).not.toBeInTheDocument();
            });

            const logoutButton = screen.getByText('登出');
            fireEvent.click(logoutButton);

            expect(mockLogout).toHaveBeenCalled();
            expect(mockNavigate).toHaveBeenCalledWith('/login', { replace: true, state: null });
        });
    });
});
