// src/components/Header.jsx (đã có)
import { Link } from 'react-router-dom'
// ... giữ nguyên

// src/components/Footer.jsx (nếu chưa có, tạo nhanh)
export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-8 mt-20">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <p>&copy; 2025 SportZone. All rights reserved.</p>
      </div>
    </footer>
  )
}