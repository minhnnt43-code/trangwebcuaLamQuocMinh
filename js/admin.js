// --- FILE: js/admin.js ---

import { getAllUsers } from './firebase.js';
import { showNotification, openModal, formatDate } from './common.js';

// Email duy nhất được làm Admin
const ADMIN_EMAIL = "lqm186005@gmail.com";

export const initAdminModule = async (currentUser) => {
    // 1. Kiểm tra Email Admin (Hardcode)
    if (!currentUser || currentUser.email !== ADMIN_EMAIL) {
        return; // Không phải Admin thì thoát ngay
    }

    console.log("👋 Xin chào Admin:", currentUser.email);

    // 2. Thêm nút "Quản trị Admin" vào đầu Sidebar
    const sidebarMenu = document.querySelector('.nav-menu');
    // Kiểm tra xem nút đã tồn tại chưa để tránh trùng lặp
    if (document.querySelector('.nav-item-admin')) return;

    const adminLi = document.createElement('li');
    adminLi.className = 'nav-item-admin';
    adminLi.innerHTML = `
        <button class="nav-btn" style="color: #ffeb3b; font-weight: bold; border: 1px dashed rgba(255, 235, 59, 0.3);">
            👮 Quản trị hệ thống
        </button>
    `;
    
    sidebarMenu.insertBefore(adminLi, sidebarMenu.firstChild);

    // 3. Sự kiện click nút Admin
    adminLi.querySelector('button').addEventListener('click', () => {
        // TRUYỀN currentUser VÀO HÀM NÀY
        renderAdminDashboard(currentUser);
        openModal('admin-modal');
    });
};

// Hàm vẽ giao diện Admin (Nhận thêm tham số currentUser)
const renderAdminDashboard = async (currentUser) => {
    const tbody = document.getElementById('admin-user-list');
    const totalCountEl = document.getElementById('admin-total-users');
    
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding: 20px;">⏳ Đang tải dữ liệu từ Server...</td></tr>';
    
    try {
        const users = await getAllUsers();
        
        if (totalCountEl) totalCountEl.textContent = users.length;
        tbody.innerHTML = '';

        // Sắp xếp: Ai đăng nhập gần nhất lên đầu
        users.sort((a, b) => {
            const dateA = new Date(a.lastUpdated || 0);
            const dateB = new Date(b.lastUpdated || 0);
            return dateB - dateA;
        });

        users.forEach((u, index) => {
            const lastLogin = u.lastUpdated ? formatDate(u.lastUpdated) : 'Chưa hoạt động';
            const taskCount = u.tasks ? u.tasks.length : 0;
            const docCount = u.documents ? u.documents.length : 0;
            
            const fullName = u.personalInfo?.fullName || 'Người dùng ẩn danh';
            const avatar = u.settings?.customAvatarUrl || 'https://placehold.co/30';
            
            // SỬA LỖI Ở ĐÂY: currentUser giờ đã được định nghĩa từ tham số truyền vào
            const isMe = (currentUser && u.id === currentUser.uid);
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="text-align: center;">${index + 1}</td>
                <td>
                    <div style="display:flex; align-items:center; gap:10px;">
                        <img src="${avatar}" style="width:32px; height:32px; border-radius:50%; object-fit:cover; border: 1px solid #ccc;">
                        <div style="display:flex; flex-direction:column;">
                            <strong style="color: var(--primary-blue);">${escapeHTML(fullName)}</strong>
                            <small style="color:#888; font-size: 0.8rem;">ID: ${u.id.substring(0, 8)}...</small>
                        </div>
                    </div>
                </td>
                <td>
                    <span class="tag-badge" style="background:#e3f2fd; color:#0d47a1;">${taskCount} tasks</span>
                    <span class="tag-badge" style="background:#fff3e0; color:#e65100;">${docCount} docs</span>
                </td>
                <td>${lastLogin}</td>
                <td>
                    ${isMe 
                        ? '<span style="color:green; font-weight:bold; background: #e8f5e9; padding: 2px 6px; border-radius: 4px;">Admin (Bạn)</span>' 
                        : `<button class="btn-view-user" style="background:var(--primary-blue); color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; font-size: 0.8rem;" onclick="alert('ID người dùng: ${u.id}')">Chi tiết</button>`
                    }
                </td>
            `;
            tbody.appendChild(tr);
        });

    } catch (error) {
        console.error(error);
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="color:red; text-align:center; padding: 20px;">
                    <strong>⚠️ Lỗi truy cập!</strong><br>
                    <small>${error.message}</small>
                </td>
            </tr>`;
    }
};

function escapeHTML(str) {
    if (!str) return "";
    return str.replace(/[&<>'"]/g, tag => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'}[tag]));
}