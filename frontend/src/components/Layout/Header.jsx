import React from 'react'
import '../../styles/layout/header.css'

const nav_items = [
    {id: 'list',label:'รายการอาหาร', path: '/foods'},
    {id: 'create', label: 'เพิ่มอาหาร', path: '/foods/:id/edit'}
]
function Header({ activeMenu = 'list' , onSelectMenu }) {
    const handleMenuClick = (e, menuId) => {
        if (onSelectMenu) {
            e.preventDefault();
            onSelectMenu(menuId)
        }
    }
  return (
    <header className="header">
        <div className="header-brand">
        <div className="brand-logo"/>
        <span className='brand-title'>ระบบจัดเก็บข้อมูลอาหารสำเร็จรูป</span>    
        </div>
        
        <nav className='header-nav'>
            {nav_items.map((item) => {
                const isActive = activeMenu === item.id;

            
            return (
                <a 
                    key={item.id}
                    href={item.path}
                    onClick = {(e) => handleMenuClick(e, item.id)}
                    className= {`nav-link ${isActive ? 'active': ""}`}
                >
                {item.label}
                </a>
            );
        })}
        </nav>
    </header>
  )
}

export default Header