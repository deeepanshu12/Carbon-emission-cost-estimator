const app = require('./src/app')



const PORT = 3001

app.listen(PORT, () =>{
    console.log(`server running at http://localhost:${PORT}`)
})