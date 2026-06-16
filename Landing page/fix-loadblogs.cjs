const fs = require('fs');
let code = fs.readFileSync('a:/Protctus/Protctus-site/Landing page/public/admin/app.js', 'utf8');
code = code.replace(/window\.loadBlogs = async function\(\) \{[\s\S]*?\};\n/, `window.loadBlogs = async function() {
  try {
    const res = await fetch(\`\${API_BASE}/blogs\`, { headers: authHeaders() });
    if (!res.ok) throw new Error('API failed');
    const blogs = await res.json();
    let html = '';
    blogs.forEach(data => {
      html += \`<tr>
        <td>\${data.title}</td>
        <td>\${data.slug}</td>
        <td>\${data.updatedAt ? new Date(data.updatedAt).toLocaleDateString() : 'Just now'}</td>
        <td><button class='btn btn-ghost' onclick='editBlog("\\\${data.slug}")'>Edit</button></td>
      </tr>\`;
    });
    document.getElementById('blogs-table-body').innerHTML = html || '<tr><td colspan="4" align="center">No blogs found</td></tr>';
  } catch(e) {
    console.error(e);
  }
};
`);
fs.writeFileSync('a:/Protctus/Protctus-site/Landing page/public/admin/app.js', code);
