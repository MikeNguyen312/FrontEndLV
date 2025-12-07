// backend/models/KhachHang.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const KhachHang = sequelize.define('KhachHang', {
    ID_KhachHang: {
      type: DataTypes.STRING(150),
      primaryKey: true
    },
    HoTen: {
      type: DataTypes.STRING(255),
      allowNull: false,
      collate: 'utf8mb4_unicode_ci'
    },
    GioiTinh: {
      type: DataTypes.ENUM('Nam', 'Nữ', 'Khác'),
      defaultValue: 'Khác'
    },
    SoDienThoai: {
      type: DataTypes.STRING(20),
      allowNull: false,
      collate: 'utf8mb4_unicode_ci'
    },
    Email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      collate: 'utf8mb4_unicode_ci'
    },
    Password: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    DiaChi: {
      type: DataTypes.STRING(255),
      allowNull: false,
      collate: 'utf8mb4_unicode_ci'
    }
  }, {
    tableName: 'KhachHang',
    timestamps: false,
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',
    indexes: [
      {
        unique: true,
        fields: ['SoDienThoai', 'Email']
      }
    ]
  });

  return KhachHang;
};