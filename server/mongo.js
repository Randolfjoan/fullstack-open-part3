// 3.12: database from the command line.
//
//   node mongo.js <password> <name> <number>   -> adds an entry
//   node mongo.js <password>                   -> lists the entries
//
// The password is NEVER committed to the repository: it arrives in the
// first argument and the URI is built in memory.
import 'dotenv/config'

import mongoose from 'mongoose'

const [, , password, name, number] = process.argv

if (!password) {
  console.log('Usage: node mongo.js <password> [name] [number]')
  process.exit(1)
}

const user = process.env.MONGODB_USER || 'fullstackopen'
const uri = `mongodb+srv://${user}:${password}@cluster0.mongodb.net/?retryWrites=true&w=majority`

mongoose.set('strictQuery', true)

await mongoose.connect(uri)

if (name && number) {
  const person = { name, number }
  await mongoose.connection.collection('persons').insertOne(person)
  console.log(`added ${name} ${number} to the phonebook`)
} else {
  console.log(await mongoose.connection.collection('persons').find({}).toArray())
}

// 3.12: the connection is closed AFTER the work, not before.
await mongoose.connection.close()
