const fs = require('fs');
const filePath = 'src/components/RoleSwitcher/PatientRoleView.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

const regex = /                  <\/div>\n                <\/div>\n              <\/div>\n            <\/div>\n            <\/div>\n            <\/div>\n            <\/div>\n            <\/div>/g;

content = content.replace(regex, `                  </div>\n                </div>\n              </div>\n            </div>\n            </div>`);

fs.writeFileSync(filePath, content);
