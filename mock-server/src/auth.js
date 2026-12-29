// Lets a request through only when it carries a token we gave out.
export function requireUser(store) {
  return (req, res, next) => {
    const token = req.get('Authorization')?.replace('Bearer ', '');
    const user = store.data.users.find((u) => u.id === store.data.tokens[token]);
    if (!user) return res.status(401).json({ message: 'Please sign in again' });
    req.user = user;
    next();
  };
}

export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user.roles.includes(role)) return res.status(403).json({ message: `Only for the ${role} role` });
    next();
  };
}
