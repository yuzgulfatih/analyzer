import ModbusRTU from "modbus-serial";

export const modbusClient = new ModbusRTU();

export const readMachineData = async (machineId: number) => {
    try {
        await modbusClient.setID(machineId);
        const data = await modbusClient.readHoldingRegisters(0, 3);
        return {
            speed: data.data[0],
            temperature: data.data[1],
            pressure: data.data[2] / 10.0,
        };
    } catch (error) {
        console.error('❌ Modbus veri okuma hatası:', error);
        return { speed: 0, temperature: 0, pressure: 0 };
    }
};