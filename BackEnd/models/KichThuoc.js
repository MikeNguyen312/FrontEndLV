module.exports = (sequelize, DataTypes) => {
  const KichThuoc = sequelize.define('KichThuoc', {
    ID_BienThe: {
      type: DataTypes.STRING(150),
      primaryKey: true
    },
    ID_KichThuoc: {
      type: DataTypes.STRING(150),
      primaryKey: true
    },
    TenKichThuoc: {
      type: DataTypes.STRING(50),
      allowNull: false
    }
  }, {
    tableName: 'KichThuoc',
    timestamps: false
  });

  KichThuoc.associate = (models) => {
    KichThuoc.belongsTo(models.BienThe, {
      foreignKey: 'ID_BienThe',
      onDelete: 'CASCADE'
    });
  };

  return KichThuoc;
};