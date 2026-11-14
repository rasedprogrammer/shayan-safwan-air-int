/**
 * @file seed.js
 * @desc Seeds the database with sample data
 * Run: npm run seed
 */
require('dotenv').config();
const mongoose      = require('mongoose');
const bcrypt        = require('bcryptjs');
const { connectDB, disconnectDB } = require('./src/config/database');

const User         = require('./src/models/User.model');
const Customer     = require('./src/models/Customer.model');
const Ticket       = require('./src/models/Ticket.model');
const Ledger       = require('./src/models/Ledger.model');
const Voucher      = require('./src/models/Voucher.model');
const FinancialYear= require('./src/models/FinancialYear.model');

const COLORS = { reset:'[0m', green:'[32m', red:'[31m', yellow:'[33m', cyan:'[36m', bold:'[1m' };
const log = (c, m) => console.log(`${COLORS[c]}${m}${COLORS.reset}`);

async function seedAll() {
  await connectDB();
  try {
    log('yellow','🗑  Clearing existing data...');
    await Promise.all([User.deleteMany(), Customer.deleteMany(), Ticket.deleteMany(), Ledger.deleteMany(), Voucher.deleteMany(), FinancialYear.deleteMany()]);

    // ── Financial Year ─────────────────────────────────────
    const fy = await FinancialYear.create({ name:'FY 2025-2026', startDate:new Date('2025-07-01'), endDate:new Date('2026-06-30'), isActive:true });
    log('green', '✅ Financial Year created');

    // ── Users ──────────────────────────────────────────────
    const users = await User.insertMany([
      { name:'System Admin',  email:'admin@shayansafwanairint.com',    password:await bcrypt.hash('Admin@123',10),    role:'admin',         permissions:['tickets','customers','ledgers','vouchers','reports','settings'], isActive:true },
      { name:'Sales Manager', email:'sales@shayansafwanairint.com',    password:await bcrypt.hash('Sales@123',10),    role:'sales_manager', permissions:['tickets','customers','reports'], isActive:true },
      { name:'Accountant',    email:'accounts@shayansafwanairint.com', password:await bcrypt.hash('Accounts@123',10), role:'accountant',    permissions:['ledgers','vouchers','reports'], isActive:true },
      { name:'Staff Member',  email:'staff@shayansafwanairint.com',    password:await bcrypt.hash('Staff@123',10),    role:'staff',         permissions:['tickets'], isActive:false },
    ]);
    const adminId = users[0]._id;
    log('green',`✅ ${users.length} Users created`);

    // ── Customers ──────────────────────────────────────────
    const custs = await Customer.insertMany([
      { accountCode:'KTI0101', name:'MD ABJAL HOSSIN',       phone:'01711-223344', email:'abjal@gmail.com',    address:'Dhaka',      openingBalance:955735, currentBalance:848735, customerType:'agent',      createdBy:adminId },
      { accountCode:'KTI0102', name:'MD ABDUL KADER',        phone:'01811-334455', email:'kader@gmail.com',    address:'Chittagong', openingBalance:48500,  currentBalance:48500,  customerType:'individual', createdBy:adminId },
      { accountCode:'KTI0103', name:'MUHAMMED TAREK MIAH',   phone:'01611-445566', email:'tarek@gmail.com',    address:'Sylhet',     openingBalance:71000,  currentBalance:71000,  customerType:'individual', createdBy:adminId },
      { accountCode:'KTI0104', name:'MD SZAID HASSAN SAKIB', phone:'01911-556677', email:'sakib@gmail.com',    address:'Rajshahi',   openingBalance:58760,  currentBalance:58760,  customerType:'individual', createdBy:adminId },
      { accountCode:'KTI0105', name:'JAHANGIR VIA TRAVELS',  phone:'01511-667788', email:'jahangir@gmail.com', address:'Dhaka',      openingBalance:250000, currentBalance:250000, customerType:'corporate',  createdBy:adminId },
    ]);
    log('green',`✅ ${custs.length} Customers created`);

    // ── Tickets ────────────────────────────────────────────
    const tkts = await Ticket.insertMany([
      { ticketNumber:'TKT20250001', passenger:{name:'MD ABDUL KADER',passport:'AB1234567'}, issueDate:new Date('2025-11-22'), flightDate:new Date('2025-11-25'), route:'DAC-SHJ-DMM', airline:'G9', pnr:'6LZHIB',  fare:48500, commission:500,  tax:0, totalAmount:48000, count:1, reference:'Jahangir Vai',    customer:custs[1]._id, status:'issued', paymentStatus:'unpaid',  financialYear:fy._id, createdBy:adminId },
      { ticketNumber:'TKT20250002', passenger:{name:'MD SZAID HASSAN SAKIB',passport:'BX9876543'}, issueDate:new Date('2025-11-03'), flightDate:new Date('2025-11-04'), route:'DAC-DXB-RUH', airline:'EK', pnr:'W529EW',  fare:58760, commission:760,  tax:0, totalAmount:58000, count:1, reference:'Direct Customer', customer:custs[3]._id, status:'issued', paymentStatus:'unpaid',  financialYear:fy._id, createdBy:adminId },
      { ticketNumber:'TKT20250003', passenger:{name:'MUHAMMED TAREK MIAH',passport:'CY1122334'},   issueDate:new Date('2025-11-03'), flightDate:new Date('2025-11-04'), route:'DAC-DXB-DMM', airline:'EK', pnr:'96AO9U',  fare:71000, commission:1000, tax:0, totalAmount:70000, count:1, reference:'Jahangir Vai',    customer:custs[2]._id, status:'issued', paymentStatus:'partial', financialYear:fy._id, createdBy:adminId },
    ]);
    log('green',`✅ ${tkts.length} Tickets created`);

    // ── Ledger Entries ─────────────────────────────────────
    await Ledger.insertMany([
      { docNo:'JV-00000001',   date:new Date('2025-11-02'), customer:custs[0]._id, transactionType:'credit', amount:107000, balance:848735, description:'Received 02 Tickets DMM on 6E',    remarks:'Payment received', referenceType:'manual', financialYear:fy._id, createdBy:adminId },
      { docNo:'CRV-00000001',  date:new Date('2025-11-03'), customer:custs[0]._id, transactionType:'credit', amount:250000, balance:598735, description:'Cash In Hand – Ledger Adjustment', remarks:'Bank Deposit',      referenceType:'manual', financialYear:fy._id, createdBy:adminId },
      { docNo:'INVT-00000001', date:new Date('2025-11-03'), customer:custs[3]._id, transactionType:'debit',  amount:58760,  balance:58760,  description:'Ticket: DAC-DXB-RUH | PNR: W529EW',remarks:'Auto Invoice',      referenceType:'ticket', referenceId:tkts[1]._id, financialYear:fy._id, createdBy:adminId },
      { docNo:'INVT-00000002', date:new Date('2025-11-03'), customer:custs[2]._id, transactionType:'debit',  amount:71000,  balance:71000,  description:'Ticket: DAC-DXB-DMM | PNR: 96AO9U',remarks:'Auto Invoice',      referenceType:'ticket', referenceId:tkts[2]._id, financialYear:fy._id, createdBy:adminId },
    ]);
    log('green','✅ 4 Ledger entries created');

    // ── Vouchers ───────────────────────────────────────────
    await Voucher.insertMany([
      { voucherNo:'CRV-00000001', date:new Date('2025-11-02'), voucherType:'cash_receipt', accountFrom:'MD ABJAL HOSSIN (KTI0101)', accountTo:'Cash In Hand',       amount:107000, paymentMode:'cash',          status:'approved', remarks:'2 tickets payment', financialYear:fy._id, createdBy:adminId, approvedBy:adminId },
      { voucherNo:'BRV-00000001', date:new Date('2025-11-03'), voucherType:'bank_receipt', accountFrom:'MD ABJAL HOSSIN (KTI0101)', accountTo:'Islami Bank Account', amount:250000, paymentMode:'bank_transfer', status:'approved', remarks:'Ledger adjustment',  financialYear:fy._id, createdBy:adminId, approvedBy:adminId },
      { voucherNo:'CPV-00000001', date:new Date('2025-11-05'), voucherType:'cash_payment', accountFrom:'Cash In Hand',             accountTo:'Air Arabia Agent',    amount:45000,  paymentMode:'cash',          status:'approved', remarks:'Ticket cost',       financialYear:fy._id, createdBy:adminId, approvedBy:adminId },
    ]);
    log('green','✅ 3 Vouchers created');

    log('cyan', '\n════════════════════════════════════════');
    log('bold', '🎉  SEEDING COMPLETE!');
    log('cyan', '════════════════════════════════════════');
    log('green','👑  admin@shayansafwanairint.com   / Admin@123');
    log('green','📊  sales@shayansafwanairint.com   / Sales@123');
    log('green','💼  accounts@shayansafwanairint.com / Accounts@123');
    log('cyan', '════════════════════════════════════════\n');
  } catch(e) { log('red', '❌ Seed error: ' + e.message); }
  finally    { await disconnectDB(); process.exit(0); }
}

seedAll();
