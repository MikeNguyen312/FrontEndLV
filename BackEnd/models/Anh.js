module.exports = (sequelize, DataTypes) => {
  const Anh = sequelize.define('Anh', {
    ID_BienThe: {
      type: DataTypes.STRING(150),
      primaryKey: true
    },
    ID_Anh: {
      type: DataTypes.STRING(150),
      primaryKey: true
    },
    TenAnh: {
      type: DataTypes.TEXT, 
      allowNull: true
    }
  }, {
    tableName: 'Anh',
    timestamps: false
  });

  Anh.associate = (models) => {
    Anh.belongsTo(models.BienThe, {
      foreignKey: 'ID_BienThe',
      onDelete: 'CASCADE'
    });
  };

  return Anh;
};