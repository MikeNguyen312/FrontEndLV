module.exports = (sequelize, DataTypes) => {
  const DonHang = sequelize.define('DonHang', {
    ID_DonHang: {
      type: DataTypes.STRING(150),
      primaryKey: true
    },
    ID_KhachHang: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    NgayDat: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    TongTien: {
      type: DataTypes.DECIMAL(18, 2),
      allowNull: false
    },
    PhuongThucThanhToan: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    TrangThai: {
      type: DataTypes.ENUM('Chờ xác nhận', 'Đang xử lý', 'Đang giao', 'Hoàn thành', 'Hủy'),
      defaultValue: 'Chờ xác nhận'
    }
  }, {
    tableName: 'DonHang',
    timestamps: false
  });

  DonHang.associate = (models) => {
    DonHang.belongsTo(models.KhachHang, { foreignKey: 'ID_KhachHang', onDelete: 'CASCADE' });
    DonHang.hasMany(models.ChiTietDonHang, { foreignKey: 'ID_DonHang', onDelete: 'CASCADE' });
  };

  return DonHang;
};