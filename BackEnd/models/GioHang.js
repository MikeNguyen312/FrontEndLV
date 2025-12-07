module.exports = (sequelize, DataTypes) => {
  const GioHang = sequelize.define('GioHang', {
    ID_GioHang: {
      type: DataTypes.STRING(150),
      primaryKey: true
    },
    ID_KhachHang: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    ID_BienThe: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    ID_SanPham: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    Mau: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    KichThuoc: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    SoLuong: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: 1
      }
    }
  }, {
    tableName: 'GioHang',
    timestamps: false
  });

  GioHang.associate = (models) => {
    GioHang.belongsTo(models.KhachHang, { foreignKey: 'ID_KhachHang', onDelete: 'CASCADE' });
    GioHang.belongsTo(models.BienThe, { foreignKey: 'ID_BienThe', onDelete: 'CASCADE' });
    GioHang.belongsTo(models.SanPham, { foreignKey: 'ID_SanPham', onDelete: 'CASCADE' });
  };

  return GioHang;
};

