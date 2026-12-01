/**
 * db.js — IronForge local database using localStorage
 * All member data is stored under the key 'iforge_db'
 */

const DB_KEY = 'iforge_db';

const DB = {
  /** Load full database object */
  load() {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return { members: [] };
    try { return JSON.parse(raw); }
    catch(e) { return { members: [] }; }
  },

  /** Save full database object */
  save(data) {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
  },

  /** Get all members */
  getMembers() {
    return this.load().members;
  },

  /** Get a single member by id */
  getMember(id) {
    return this.getMembers().find(m => m.id === id) || null;
  },

  /** Get a member by email */
  getMemberByEmail(email) {
    return this.getMembers().find(m => m.email === email.toLowerCase()) || null;
  },

  /** Add a new member */
  addMember(memberData) {
    const data = this.load();
    const member = {
      id: Date.now(),
      name:        memberData.name.trim(),
      email:       memberData.email.trim().toLowerCase(),
      phone:       memberData.phone.trim(),
      password:    memberData.password,
      plan:        memberData.plan,         // GOLD | SILVER | BRONZE
      joinDate:    memberData.joinDate || new Date().toISOString().split('T')[0],
      lastPayment: memberData.lastPayment || new Date().toISOString().split('T')[0],
    };
    data.members.push(member);
    this.save(data);
    return member;
  },

  /** Update member fields */
  updateMember(id, updates) {
    const data = this.load();
    const idx = data.members.findIndex(m => m.id === id);
    if (idx === -1) return false;
    data.members[idx] = { ...data.members[idx], ...updates };
    this.save(data);
    return data.members[idx];
  },

  /** Delete a member */
  deleteMember(id) {
    const data = this.load();
    data.members = data.members.filter(m => m.id !== id);
    this.save(data);
  },

  /** Record a payment for a member (sets lastPayment to today) */
  recordPayment(id) {
    return this.updateMember(id, {
      lastPayment: new Date().toISOString().split('T')[0]
    });
  }
};
