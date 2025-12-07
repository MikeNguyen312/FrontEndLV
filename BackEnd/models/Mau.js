module.exports = (sequelize, DataTypes) => {
  const Mau = sequelize.define('Mau', {
    ID_BienThe: {
      type: DataTypes.STRING(150),
      primaryKey: true
    },
    ID_Mau: {
      type: DataTypes.STRING(150),
      primaryKey: true
    },
    TenMau: {
      type: DataTypes.STRING(50),
      allowNull: false
    }
  }, {
    tableName: 'Mau',
    timestamps: false
  });

  Mau.associate = (models) => {
    Mau.belongsTo(models.BienThe, {
      foreignKey: 'ID_BienThe',
      onDelete: 'CASCADE'
    });
  };

  return Mau;
};