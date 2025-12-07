module.exports = (sequelize, DataTypes) => {
  const ChiTietDonHang = sequelize.define('ChiTietDonHang', {
    ID_ChiTiet: {
      type: DataTypes.STRING(150),
      primaryKey: true
    },
    ID_DonHang: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    ID_SanPham: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    GiaBan: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    SoLuong: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
  }, {
    tableName: 'ChiTietDonHang',
    timestamps: false
  });

  ChiTietDonHang.associate = (models) => {
    ChiTietDonHang.belongsTo(models.DonHang, { foreignKey: 'ID_DonHang', onDelete: 'CASCADE' });
    ChiTietDonHang.belongsTo(models.SanPham, { foreignKey: 'ID_SanPham', onDelete: 'CASCADE' });
  };

  return ChiTietDonHang;
};