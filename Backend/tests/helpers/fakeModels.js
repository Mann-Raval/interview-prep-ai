const mongoose = require("mongoose")

/*
 * Tiny in-memory stand-ins for the Mongoose models, so tests run without MongoDB.
 * They support just the query features the app uses: equality, $in, $ne, $gte, sort, select.
 */
const idOf = (v) => String(v?._id ?? v)

function matches(doc, filter = {}) {
    return Object.entries(filter).every(([key, cond]) => {
        const actual = doc[key]
        if (cond && typeof cond === "object" && !(cond instanceof Date) && !(cond instanceof mongoose.Types.ObjectId)) {
            if ("$in" in cond) return cond.$in.map(idOf).includes(idOf(actual))
            if ("$ne" in cond) return idOf(actual) !== idOf(cond.$ne)
            if ("$gte" in cond) return actual >= cond.$gte
        }
        return idOf(actual) === idOf(cond)
    })
}

function applySelect(doc, select) {
    if (!select) return doc
    const fields = select.split(/\s+/).filter(Boolean)
    const out = { ...doc }
    if (fields.every((f) => f.startsWith("-"))) {
        fields.forEach((f) => delete out[f.slice(1)])
        return out
    }
    const picked = { _id: doc._id }
    fields.forEach((f) => { picked[f] = doc[f] })
    return picked
}

function applyUpdate(doc, update) {
    const { $set, $unset, ...direct } = update
    Object.assign(doc, direct, $set)
    Object.keys($unset || {}).forEach((k) => delete doc[k])
    doc.updatedAt = new Date()
}

function createFakeReportModel() {
    let docs = []
    const model = {
        __docs: () => docs,
        __reset: () => { docs = [] },
        async create(data) {
            const doc = { ...data, _id: new mongoose.Types.ObjectId(), createdAt: new Date(), updatedAt: new Date() }
            docs.push(doc)
            return { ...doc }
        },
        findOne(filter) {
            let list = docs.filter((d) => matches(d, filter))
            let select
            const query = {
                sort: () => { list = [...list].reverse(); return query },
                select: (s) => { select = s; return query },
                then: (res, rej) => Promise.resolve(list[0] ? applySelect({ ...list[0] }, select) : null).then(res, rej),
            }
            return query
        },
        find(filter) {
            let list = docs.filter((d) => matches(d, filter))
            let select
            const query = {
                sort: () => { list = [...list].reverse(); return query },
                select: (s) => { select = s; return query },
                then: (res, rej) => Promise.resolve(list.map((d) => applySelect({ ...d }, select))).then(res, rej),
            }
            return query
        },
        async findOneAndUpdate(filter, update) {
            const doc = docs.find((d) => matches(d, filter))
            if (!doc) return null
            applyUpdate(doc, update)
            return { ...doc }
        },
        async updateOne(filter, update) {
            const doc = docs.find((d) => matches(d, filter))
            if (doc) applyUpdate(doc, update)
            return { matchedCount: doc ? 1 : 0 }
        },
        async updateMany(filter, update) {
            docs.filter((d) => matches(d, filter)).forEach((d) => applyUpdate(d, update))
        },
        async countDocuments(filter) {
            return docs.filter((d) => matches(d, filter)).length
        },
        async findOneAndDelete(filter) {
            const i = docs.findIndex((d) => matches(d, filter))
            return i === -1 ? null : docs.splice(i, 1)[0]
        },
    }
    return model
}

function createFakeUserModel() {
    let users = []
    class FakeUser {
        constructor(data) { Object.assign(this, data) }
        async save() {
            this._id = new mongoose.Types.ObjectId()
            users.push(this)
            return this
        }
        static __reset() { users = [] }
        static async findOne(filter) {
            const clauses = filter.$or || [filter]
            return users.find((u) => clauses.some((c) => Object.entries(c).every(([k, v]) => u[k] === v))) || null
        }
        static async findById(id) {
            return users.find((u) => idOf(u._id) === idOf(id)) || null
        }
    }
    return FakeUser
}

module.exports = { createFakeReportModel, createFakeUserModel }
