module.exports = (sequelize, DataTypes) => {
  const BinhLuan = sequelize.define('BinhLuan', {
    ID_BinhLuan: {
      type: DataTypes.STRING(150),
      primaryKey: true
    },
    ID_KhachHang: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    ID_SanPham: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    NgayBinhLuan: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    NoiDung: {
      type: DataTypes.STRING(500),
      allowNull: false
    },
    DanhGia: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: { min: 1, max: 5 }
    }
  }, {
    tableName: 'BinhLuan',
    timestamps: false
  });

  BinhLuan.associate = (models) => {
    BinhLuan.belongsTo(models.KhachHang, { foreignKey: 'ID_KhachHang', onDelete: 'CASCADE' });
    BinhLuan.belongsTo(models.SanPham, { foreignKey: 'ID_SanPham', onDelete: 'CASCADE' });
  };

  return BinhLuan;
};