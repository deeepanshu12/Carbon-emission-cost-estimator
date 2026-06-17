const { timeStamp } = require('console');
const  crypto = require('crypto')


const Carbon_Offset_price = 0.015;
const PYTHON_SERVER = "http://127.0.0.1:8000/calculate-emissions";
async function carbon_Calc(req,res) {
    const cartData = req.body;
    let FastResponce;

    try {
      FastResponce = await fetch(PYTHON_SERVER,{
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(cartData)
      })
    }
    catch(err) {
      console.error('Python engine request failed:', err);
      return res.status(502).json({message:'failed to communicate with engine'});
    }

    if (!FastResponce?.ok) {
      return res.status(502).json({message:'failed to communicate with engine'});
    }

    const CarbonData = await FastResponce.json();
    const totalco2kg = CarbonData.total_co2_kg || 0;
    const offsetCostperKg = totalco2kg * Carbon_Offset_price;
    res.json({
        transaction_id: crypto.randomUUID(),
        timeStamp:new Date().toDateString(),
        environment_impact: {
            total_co2_kg: totalco2kg,
            equivalent_trees_needed: Math.ceil(totalco2kg / 21)
        },
        financials:{
            offset_cost: parseFloat(offsetCostperKg.toFixed(2)),
            message: `Add $${offsetCostperKg.toFixed(2)} to your order`
        }
    });

}

module.exports = carbon_Calc;