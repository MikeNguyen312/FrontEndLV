module.exports = (sequelize, DataTypes) => {
  const SanPham = sequelize.define('SanPham', {
    ID_SanPham: {
      type: DataTypes.STRING(150),
      primaryKey: true
    },
    Ten: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    Loai: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    GioiTinh: {  
      type: DataTypes.ENUM('Nam', 'Nữ', 'Unisex'),
      defaultValue: 'Unisex'
    },
    Hang: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    ThongTin: {
      type: DataTypes.STRING(500)
    }
  }, {
    tableName: 'SanPham',
    timestamps: false
  });

  SanPham.associate = (models) => {
    SanPham.hasMany(models.BienThe, { foreignKey: 'ID_SanPham', onDelete: 'CASCADE' });
    SanPham.hasMany(models.BinhLuan, { foreignKey: 'ID_SanPham', onDelete: 'CASCADE' });
    SanPham.hasMany(models.ChiTietDonHang, { foreignKey: 'ID_SanPham', onDelete: 'CASCADE' });
    SanPham.hasMany(models.KhuyenMai, { foreignKey: 'ID_SanPham', onDelete: 'SET NULL' });
  };

  return SanPham;
};