module.exports = (sequelize, DataTypes) => {
  const KhuyenMai = sequelize.define('KhuyenMai', {
    ID_KhuyenMai: {
      type: DataTypes.STRING(150),
      primaryKey: true
    },
    ID_SanPham: {
      type: DataTypes.STRING(150),
      allowNull: true
    },
    TenKhuyenMai: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    TyLeGiam: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false
    },
    NgayBatDau: {
      type: DataTypes.DATE, 
      allowNull: false
    },
    NgayKetThuc: {
      type: DataTypes.DATE, 
      allowNull: false
    }
  }, {
    tableName: 'KhuyenMai',
    timestamps: false
  });

  KhuyenMai.associate = (models) => {
    KhuyenMai.belongsTo(models.SanPham, { 
      foreignKey: 'ID_SanPham', 
      onDelete: 'SET NULL' 
    });
  };

  return KhuyenMai;
};