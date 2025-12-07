module.exports = (sequelize, DataTypes) => {
  const BienThe = sequelize.define('BienThe', {
    ID_BienThe: {
      type: DataTypes.STRING(150),
      primaryKey: true
    },
    ID_SanPham: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    Gia: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    SoLuong: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
  }, {
    tableName: 'BienThe',
    timestamps: false
  });

  BienThe.associate = (models) => {
    BienThe.belongsTo(models.SanPham, { foreignKey: 'ID_SanPham', onDelete: 'CASCADE' });
    BienThe.hasMany(models.Mau, { foreignKey: 'ID_BienThe', onDelete: 'CASCADE' });
    BienThe.hasMany(models.KichThuoc, { foreignKey: 'ID_BienThe', onDelete: 'CASCADE' });
    BienThe.hasMany(models.Anh, { foreignKey: 'ID_BienThe', onDelete: 'CASCADE' });
  };

  return BienThe;
};