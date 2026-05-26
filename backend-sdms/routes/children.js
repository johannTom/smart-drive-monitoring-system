//kenneth Oluoch
//api to handle chidren operations

const express = require('express');
const router = express.Router();

global.children = global.children || [
  { id: 1, name: 'Alice', age: 17, parentId: 1},
  { id: 2, name: 'Bob', age: 18, parentId: 1 },  
];

// add a new child  

router.post('/', (req, res) => {
    const { name, age, parentId } = req.body;
    if(!name || !age || !parentId){
        return res.status(400).json({ message: 'Name, age, and parentId are required' });
    }
    const id = global.children.length > 0 ? Math.max(...global.children.map(c => c.id)) + 1 : 1;
   const newchild ={id, name, age, parentId } ;
    global.children.push(newchild);
    res.status(201).json({ message: 'Child added successfully', child: { id, name, age, parentId } });
});

// get all children for a parent
router.get('/:parentId', (req, res) => {
    const parentId = parseInt(req.params.parentId);
    const result = global.children.filter(child => child.parentId === parentId);
    res.json(result);
});

//edit a child

router.put('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { name, age } = req.body;
  const child = global.children.find(c => c.id === id);
  if (!child) {
    return res.status(404).json({ error: "Child not found" });
  }
  if (name) child.name = name;
  if (age) child.age = age;
  res.json({ message: "Child updated!", child });
});

// Delete a child
router.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  global.children = global.children.filter(c => c.id !== id);
  res.json({ message: "Child deleted!" });
});

module.exports = router;

