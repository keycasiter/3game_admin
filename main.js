// 1. 全局变量定义
const WARBOOK_TYPES = {
    BATTLE: 1,      // 作战
    VIRTUAL: 2,     // 虚实
    MILITARY: 3,    // 军形
    NINE_CHANGES: 4, // 九变
    BEGIN_PLAN: 5,  // 始计
    USE_SPY: 6      // 用间
};

const SKILL_TYPES = {
    Weapon: 1,    // 武器
    Armor: 2,     // 防具
    Horse: 3,     // 坐骑
    Treasure: 4   // 宝物
};

// 全局状态变量
let currentTacticSelection = null;
let allGenerals = [];
let currentGenerals = [];
let currentPage = 1;
let allTactics = [];
let currentTactics = [];
let currentTacticPage = 1;
let selectedGeneralIndex = 0;
let totalTactics = 0;
const pageSize = 12;

// 选择状态存储
const selectedWarbooks = {};
const selectedSkills = {};
const selectedAttrAdditions = {};

// 2. 样式定义（合并所有样式到一个地方）
const styleContent = `
    /* 战法弹窗样式 */
    .tactic-item {
        padding: 15px;
        border: 1px solid #ddd;
        border-radius: 4px;
        margin-bottom: 10px;
        cursor: pointer;
        transition: all 0.3s;
    }

    .tactic-item:hover {
        transform: translateY(-2px);
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    .tactic-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 5px;
    }

    .tactic-name {
        font-weight: bold;
        font-size: 16px;
    }

    .tactic-type {
        padding: 2px 8px;
        border-radius: 3px;
        font-size: 12px;
    }

    /* 战法类型样式 */
    .type.主动 {
        background-color: #e6f7ff;
        color: #1890ff;
    }

    .type.被动 {
        background-color: #f6ffed;
        color: #52c41a;
    }

    .type.指挥 {
        background-color: #f9f0ff;
        color: #722ed1;
    }

    .type.突击 {
        background-color: #fff2e8;
        color: #fa541c;
    }

    .type.阵法 {
        background-color: #fff7e6;
        color: #fa8c16;
    }

    .type.兵种 {
        background-color: #f4ffb8;
        color: #7cb305;
    }

    .type.未知 {
        background-color: #f5f5f5;
        color: #999;
    }

    /* 战法描述样式 */
    .tactic-desc {
        font-size: 14px;
        color: #666;
        margin-top: 5px;
    }

    /* 已选择的战法样式 */
    .selected-tactic {
        display: flex;
        align-items: center;
        padding: 5px 10px;
        background: #f5f5f5;
        border-radius: 4px;
        margin-left: 10px;
    }

    .selected-tactic .item-name {
        margin-right: 10px;
    }

    .selected-tactic .remove-btn {
        cursor: pointer;
        color: #999;
        font-size: 16px;
    }

    .selected-tactic .remove-btn:hover {
        color: #ff4d4f;
    }

    /* 战法选择按钮样式 */
    .tactic-row {
        display: flex;
        align-items: center;
        margin-bottom: 10px;
    }

    .select-btn {
        padding: 6px 12px;
        border: 1px solid #d9d9d9;
        border-radius: 4px;
        background: white;
        cursor: pointer;
        transition: all 0.3s;
    }

    .select-btn:hover {
        border-color: #40a9ff;
        color: #40a9ff;
    }

    /* 添加选择按钮和显示区域的样式 */
    .selection-display {
        display: flex;
        align-items: center;
        margin-bottom: 10px;
    }

    .select-btn {
        padding: 8px 16px;
        background-color: #1890ff;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        transition: all 0.3s;
    }

    .select-btn:hover {
        background-color: #40a9ff;
    }

    .selected-item {
        display: flex;
        align-items: center;
        padding: 6px 12px;
        background: #f5f5f5;
        border-radius: 4px;
        margin-left: 10px;
    }

    .selected-item .item-name {
        margin-right: 10px;
        color: #333;
    }

    .selected-item .remove-btn {
        cursor: pointer;
        color: #999;
        font-size: 16px;
        padding: 0 4px;
    }

    .selected-item .remove-btn:hover {
        color: #ff4d4f;
    }

    /* 武将列表项样式 */
    .general-item {
        padding: 12px;
        border: 1px solid #ddd;
        border-radius: 4px;
        cursor: pointer;
        transition: all 0.3s;
    }

    .general-item:hover {
        transform: translateY(-2px);
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    .general-item .name {
        font-weight: bold;
        margin-bottom: 4px;
    }

    .general-item .info {
        font-size: 12px;
        color: #666;
    }

    /* 弹窗内容样式 */
    .modal-content {
        background-color: #fff;
        padding: 20px;
        border-radius: 8px;
        max-width: 800px;
        width: 90%;
        margin: 20px auto;
    }

    .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
        padding-bottom: 10px;
        border-bottom: 1px solid #eee;
    }

    .modal-search {
        margin-bottom: 20px;
    }

    .modal-search input {
        width: 100%;
        padding: 8px;
        border: 1px solid #ddd;
        border-radius: 4px;
        font-size: 14px;
    }

    .modal-search input:focus {
        border-color: #40a9ff;
        outline: none;
        box-shadow: 0 0 0 2px rgba(24,144,255,0.2);
    }

    /* 兵书相关样式 */
    .warbook-item {
        border: 1px solid #ddd;
        border-radius: 4px;
        padding: 10px;
        cursor: pointer;
        transition: all 0.3s;
        position: relative;
    }
    
    .warbook-item:hover {
        background-color: #f5f5f5;
    }
    
    .warbook-item.selected {
        background-color: #e8f5e9;
        border-color: #4CAF50;
    }
    
    .selected-mark {
        position: absolute;
        top: 5px;
        right: 5px;
        color: #4CAF50;
        font-weight: bold;
        font-size: 16px;
    }
`;

// 创建或更新样式元素
let styleElement = document.getElementById('customStyles');
if (!styleElement) {
    styleElement = document.createElement('style');
    styleElement.id = 'customStyles';
    document.head.appendChild(styleElement);
}
styleElement.textContent += styleContent;

// 3. 初始化函数
document.addEventListener('DOMContentLoaded', async () => {
    // 初始化所有标签页按钮
    initializeTabButtons();
    
    // 初始化所有武将选择按钮
    initializeGeneralButtons();
    
    // 初始化所有战法按钮
    initializeTacticButtons();
    
    // 初始化所有特技按钮
    initializeSkillButtons();
    
    // 初始化兵种适性按钮
    initializeArmTypeAbility();
    
    // 初始化属性加点按钮
    initializeAttrAddition();
    
    // 初始化兵书标签
    initializeWarbookTabs();
    
    // 添加武将搜索功能
    const searchInput = document.getElementById('generalSearchInput');
    if (searchInput) {
        searchInput.addEventListener('input', handleGeneralSearch);
    }
    
    // 添加分页按钮事件
    const prevBtn = document.getElementById('prevPage');
    const nextBtn = document.getElementById('nextPage');
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                updateGeneralList();
                updateGeneralPagination();
            }
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            const totalPages = Math.ceil(currentGenerals.length / pageSize);
            if (currentPage < totalPages) {
                currentPage++;
                updateGeneralList();
                updateGeneralPagination();
            }
        });
    }
    
    // 加载初始数据
    await loadGeneralList();
    
    // 添加战法搜索功能
    const tacticSearchInput = document.getElementById('tacticSearchInput');
    if (tacticSearchInput) {
        tacticSearchInput.addEventListener('input', handleTacticSearch);
    }
    
    // 初始化战法按钮
    initializeTacticButtons();
    
    // 初始化战法弹窗关闭按钮
    const tacticModal = document.getElementById('tacticSelectModal');
    const tacticCloseBtn = tacticModal?.querySelector('.close');
    if (tacticCloseBtn) {
        tacticCloseBtn.onclick = () => {
            tacticModal.style.display = 'none';
        };
    }
    
    // 初始化武将弹窗关闭按钮
    const modal = document.getElementById('generalSelectModal');
    const closeBtn = modal?.querySelector('.close');
    if (closeBtn) {
        closeBtn.onclick = () => {
            modal.style.display = 'none';
        };
    }
    
    // 点击弹窗外部关闭
    window.onclick = (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    };
    
    // 添加表单提交事件监听
    const form = document.getElementById('generalForm');
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // 验证必填项
            if (!validateTeamProperties()) {
                return;
            }
            
            // 收集表单数据
            const formData = {
                Name: document.getElementById('teamName').value.trim(),
                GeneralIds: collectGeneralIds(),
                TacticIds: collectTacticIds(),
                WarbookIds: collectWarbookIds(),
                ArmTypeAbilityIds: collectArmTypeAbilityIds(),
                ArmType: parseInt(document.getElementById('armType').value),
                Group: parseInt(document.getElementById('group').value),
                TechIds: collectTechIds(),
                AttrAdditionIds: collectAttrAdditionIds()
            };
            
            console.log('Submitting form data:', formData); // 调试日志
            
            // 提交数据
            const success = await submitFormData(formData);
            if (success) {
                console.log('提交成功');
            }
        });
    } else {
        console.error('找不到表单元素');
    }
});

// 4. 数据收集函数
function collectFormData() {
    return {
        Name: document.getElementById('teamName').value.trim(),
        GeneralIds: collectGeneralIds(),
        TacticIds: collectTacticIds(),
        WarbookIds: collectWarbookIds(),
        ArmTypeAbilityIds: collectArmTypeAbilityIds(),
        ArmType: parseInt(document.getElementById('armType').value),
        Group: parseInt(document.getElementById('group').value),
        TechIds: collectTechIds(),
        AttrAdditionIds: collectAttrAdditionIds()
    };
}

// 5. API 请求函数
async function submitFormData(formData) {
    try {
        console.log('Submitting form data:', formData); // 调试日志
        
        const response = await fetch('https://3game.tech/v1/rec_team/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const result = await response.json();
        console.log('API response:', result); // 调试日志
        
        if (result.meta && result.meta.status_code === 0) {
            alert('保存成功');
            return true;
        } else {
            const errorMsg = result.meta?.status_msg || '未知错误';
            alert(`保存失败：${errorMsg}`);
            return false;
        }
    } catch (error) {
        console.error('提交失败:', error);
        alert('保存失败，请重试');
        return false;
    }
}

// 6. 事件处理函数
// ... 其他函数保持不变 ... 

// 修改武将选择按钮的初始化
function initializeGeneralButtons() {
    // 为武将选择按钮添加点击事件
    for (let i = 1; i <= 3; i++) {
        const generalBtn = document.getElementById(`selectGeneral${i}Btn`);
        if (generalBtn) {
            generalBtn.addEventListener('click', function(e) {
                e.preventDefault();
                selectedGeneralIndex = i;
                console.log('Opening general modal for index:', i);
                openGeneralModal();
            });
        }
    }
}

// 修改表单提交事件
document.getElementById('generalForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // 验证必填项
    if (!validateTeamProperties()) {
        return;
    }
    
    // 收集表单数据
    const formData = {
        Name: document.getElementById('teamName').value.trim(),
        GeneralIds: collectGeneralIds(),
        TacticIds: collectTacticIds(),
        WarbookIds: collectWarbookIds(),
        ArmTypeAbilityIds: collectArmTypeAbilityIds(),
        ArmType: parseInt(document.getElementById('armType').value),
        Group: parseInt(document.getElementById('group').value),
        TechIds: collectTechIds(),
        AttrAdditionIds: collectAttrAdditionIds()
    };
    
    // 提交数据
    const success = await submitFormData(formData);
    if (success) {
        // 可以在这里添加成功后的其他操作，比如重置表单或跳转页面
        console.log('提交成功');
    }
});

// 修改打开武将选择弹层的函数
function openGeneralModal() {
    console.log('Opening general modal');
    const modal = document.getElementById('generalSelectModal');
    if (modal) {
        modal.style.display = 'block';
        
        // 重置搜索和分页
        currentPage = 1;
        const searchInput = document.getElementById('generalSearchInput');
        if (searchInput) {
            searchInput.value = '';
        }
        
        // 加载武将列表
        loadGeneralList();
    } else {
        console.error('未找到武将选择弹窗');
    }
}

// 修改收集兵书ID列表的函数
function collectWarbookIds() {
    // 兵书类型ID映射
    const TYPE_TO_ID = {
        1: 1,  // 作战
        2: 2,  // 虚实
        3: 3,  // 军形
        4: 4,  // 九变
        5: 55, // 始计
        6: 56  // 用间
    };
    
    const warbookIds = []; // 改为简单的ID数组
    
    // 遍历每个武将
    for (let i = 1; i <= 3; i++) {
        const generalDisplay = document.getElementById(`general${i}Display`);
        if (generalDisplay && generalDisplay.dataset.generalId) {
            const generalId = parseInt(generalDisplay.dataset.generalId);
            if (selectedWarbooks[generalId]) {
                // 遍历所有兵书类型（1-6）
                for (let type = 1; type <= 6; type++) {
                    const typeBooks = selectedWarbooks[generalId][type];
                    if (typeBooks) {
                        // 收集二级兵书
                        if (typeBooks.level2 && typeBooks.level2.length > 0) {
                            // 添加兵书类型ID（使用映射表）
                            warbookIds.push(TYPE_TO_ID[type]);
                            // 添加二级兵书ID
                            warbookIds.push(...typeBooks.level2);
                        }
                        // 收集三级兵书
                        if (typeBooks.level3 && typeBooks.level3.length > 0) {
                            // 添加兵书类型ID（如果还没添加过）
                            if (!typeBooks.level2 || typeBooks.level2.length === 0) {
                                warbookIds.push(TYPE_TO_ID[type]);
                            }
                            // 添加三级兵书ID
                            warbookIds.push(...typeBooks.level3);
                        }
                    }
                }
            }
        }
    }
    
    console.log('收集的兵书ID:', warbookIds); // 调试日志
    return warbookIds;
} 

// 修改兵种适性按钮初始化
function initializeArmTypeAbility() {
    for (let i = 1; i <= 3; i++) {
        const container = document.querySelector(`.general-container[data-index="${i}"]`);
        if (!container) continue;

        const buttons = container.querySelectorAll('.ability-btn');
        const hiddenInput = container.querySelector(`#armTypeAbility${i}`);

        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                // 移除同组其他按钮的选中状态
                buttons.forEach(b => b.classList.remove('selected'));
                // 添加当前按钮的选中状态
                btn.classList.add('selected');
                // 更新隐藏输入框的值
                hiddenInput.value = btn.dataset.value;
            });
        });
    }
}

// 修改属性加点按钮初始化
function initializeAttrAddition() {
    for (let i = 1; i <= 3; i++) {
        const container = document.querySelector(`.general-container[data-index="${i}"]`);
        if (!container) continue;

        const buttons = container.querySelectorAll('.attr-btn');
        const hiddenInput = container.querySelector(`#attrAddition${i}`);

        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                // 移除同组其他按钮的选中状态
                buttons.forEach(b => b.classList.remove('selected'));
                // 添加当前按钮的选中状态
                btn.classList.add('selected');
                // 更新隐藏输入框的值
                hiddenInput.value = btn.dataset.value;
            });
        });
    }
}

// 修改兵书标签初始化
function initializeWarbookTabs() {
    for (let i = 1; i <= 3; i++) {
        const generalContainer = document.querySelector(`.general-container[data-index="${i}"]`);
        if (!generalContainer) continue;

        const booksGroup = generalContainer.querySelector('.books-group');
        if (!booksGroup) continue;

        const tabs = booksGroup.querySelectorAll('.books-tab');
        
        tabs.forEach(tab => {
            tab.addEventListener('click', async () => {
                // 获取当前武将ID
                const generalDisplay = document.getElementById(`general${i}Display`);
                const generalId = generalDisplay?.dataset?.generalId;
                
                if (!generalId) {
                    alert('请先选择武将');
                    return;
                }
                
                // 更新标签激活状态
                const allTabs = booksGroup.querySelectorAll('.books-tab');
                allTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                // 获取兵书类型
                const warbookType = parseInt(tab.dataset.type);
                
                console.log('加载兵书数据:', {
                    generalId,
                    warbookType,
                    generalIndex: i
                });
                
                // 加载对应类型的兵书数据
                await loadWarbooksByType(generalId, warbookType, i);
            });
        });
    }
} 

// 添加武将列表相关函数
async function loadGeneralList(searchName = '') {
    try {
        // 构建URL，添加搜索参数
        const url = searchName 
            ? `https://3game.tech/v1/general/list?Name=${encodeURIComponent(searchName)}&PageNo=${currentPage}&PageSize=${pageSize}`
            : `https://3game.tech/v1/general/list?PageNo=${currentPage}&PageSize=${pageSize}`;
            
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.Meta.status_code === 0) {
            allGenerals = data.GeneralList;
            currentGenerals = allGenerals;
            updateGeneralList();
            updateGeneralPagination();
        } else {
            console.error('获取武将列表失败:', data.Meta.status_msg);
        }
    } catch (error) {
        console.error('加载武将列表失败:', error);
    }
}

// 添加更新武将列表显示的函数
function updateGeneralList() {
    const container = document.getElementById('generalList');
    
    if (!currentGenerals || currentGenerals.length === 0) {
        container.innerHTML = '<div class="no-data">未找到武将</div>';
        return;
    }
    
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    const pageGenerals = currentGenerals.slice(start, end);
    
    container.innerHTML = pageGenerals.map(general => `
        <div class="general-item" onclick="selectGeneral(${general.BaseInfo.Id}, '${general.BaseInfo.Name}')">
            <div>
                <div class="name">${general.BaseInfo.Name}</div>
                <div class="info">等级 ${general.BaseInfo.Level}</div>
            </div>
        </div>
    `).join('');
}

// 添加更新分页的函数
function updateGeneralPagination() {
    const totalPages = Math.ceil(currentGenerals.length / pageSize);
    document.getElementById('currentPage').textContent = currentPage;
    document.getElementById('totalPages').textContent = totalPages;
    
    // 更新按钮状态
    document.getElementById('prevPage').disabled = currentPage === 1;
    document.getElementById('nextPage').disabled = currentPage === totalPages;
}

// 添加武将搜索处理函数
function handleGeneralSearch(e) {
    const searchText = e.target.value.trim();
    
    // 使用防抖，避免频繁请求
    if (window.searchTimeout) {
        clearTimeout(window.searchTimeout);
    }
    
    window.searchTimeout = setTimeout(() => {
        // 重置页码到第1页
        currentPage = 1;
        loadGeneralList(searchText);
    }, 300);
}

// 修改选择武将的函数
function selectGeneral(id, name) {
    console.log('Selecting general:', {id, name, selectedGeneralIndex});
    
    // 隐藏选择按钮，显示选中的武将
    const btn = document.getElementById(`selectGeneral${selectedGeneralIndex}Btn`);
    const display = document.getElementById(`general${selectedGeneralIndex}Display`);
    
    if (btn && display) {
        // 隐藏选择按钮
        btn.style.display = 'none';
        
        // 显示选中的武将
        display.style.display = 'flex';
        display.querySelector('.item-name').textContent = name;
        
        // 存储武将ID（用于后续提交）
        display.dataset.generalId = id;
        
        // 关闭弹窗
        const modal = document.getElementById('generalSelectModal');
        modal.style.display = 'none';
        
        console.log('General selected:', {
            generalIndex: selectedGeneralIndex,
            generalId: id,
            generalName: name
        });
    }
}

// 添加移除武将的函数
function removeGeneral(index) {
    const btn = document.getElementById(`selectGeneral${index}Btn`);
    const display = document.getElementById(`general${index}Display`);
    
    if (btn && display) {
        // 显示选择按钮
        btn.style.display = 'block';
        
        // 隐藏并清空显示区域
        display.style.display = 'none';
        display.querySelector('.item-name').textContent = '';
        display.dataset.generalId = '';
        
        // 清空该武将的所有选择（战法、兵书等）
        // 清空战法
        for (let j = 1; j <= 2; j++) {
            removeTactic(index, j);
        }
        
        // 清空兵种适性
        const armTypeAbility = document.getElementById(`armTypeAbility${index}`);
        if (armTypeAbility) {
            armTypeAbility.value = '';
            const buttons = document.querySelectorAll(`.general-container[data-index="${index}"] .ability-btn`);
            buttons.forEach(btn => btn.classList.remove('selected'));
        }
        
        // 清空属性加点
        const attrAddition = document.getElementById(`attrAddition${index}`);
        if (attrAddition) {
            attrAddition.value = '';
            const buttons = document.querySelectorAll(`.general-container[data-index="${index}"] .attr-btn`);
            buttons.forEach(btn => btn.classList.remove('selected'));
        }
        
        console.log('General removed:', {index});
    } else {
        console.error('找不到武将选择按钮或显示区域');
    }
} 

// 修改打开战法选择弹窗的函数
function openTacticModal(generalIndex, tacticIndex) {
    console.log('Opening tactic modal:', {generalIndex, tacticIndex});
    
    // 检查是否已选择武将
    const generalDisplay = document.getElementById(`general${generalIndex}Display`);
    if (!generalDisplay || !generalDisplay.dataset.generalId) {
        alert('请先选择武将');
        return;
    }
    
    // 保存当前选择的武将和战法索引
    currentTacticSelection = {
        generalIndex,
        tacticIndex
    };
    
    // 显示弹窗
    const modal = document.getElementById('tacticSelectModal');
    if (modal) {
        modal.style.display = 'block';
        // 加载战法列表
        loadTacticList();
    }
}

// 修改战法按钮初始化函数
function initializeTacticButtons() {
    for (let i = 1; i <= 3; i++) {
        for (let j = 1; j <= 2; j++) {
            const btn = document.getElementById(`selectTactic${i}_${j}Btn`);
            if (btn) {
                btn.addEventListener('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    openTacticModal(i, j);
                });
            }
        }
    }
}

// 添加加载战法列表的函数
async function loadTacticList(searchName = '') {
    try {
        // 构建URL，添加搜索参数
        const url = searchName 
            ? `https://3game.tech/v1/tactic/list?Name=${encodeURIComponent(searchName)}&PageNo=${currentTacticPage}&PageSize=${pageSize}`
            : `https://3game.tech/v1/tactic/list?PageNo=${currentTacticPage}&PageSize=${pageSize}`;
            
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.Meta.status_code === 0) {
            allTactics = data.TacticList;
            totalTactics = data.Total;
            updateTacticList();
            updateTacticPagination();
        }
    } catch (error) {
        console.error('加载战法列表失败:', error);
    }
}

// 添加更新战法列表显示的函数
function updateTacticList() {
    const container = document.getElementById('tacticList');
    
    if (!allTactics || allTactics.length === 0) {
        container.innerHTML = '<div class="no-data">暂无战法数据</div>';
        return;
    }
    
    container.innerHTML = allTactics.map(tactic => {
        const typeName = getTacticTypeName(tactic.Type);
        const escapedName = tactic.Name.replace(/'/g, "\\'");
        return `
            <div class="tactic-item" onclick="selectTactic(${tactic.Id}, '${escapedName}')">
                <div class="tactic-header">
                    <span class="tactic-name">${tactic.Name}</span>
                    <span class="type ${typeName}">${typeName}</span>
                </div>
                ${tactic.Desc ? `<div class="tactic-desc">${tactic.Desc}</div>` : ''}
            </div>
        `;
    }).join('');
}

// 添加获取战法类型名称的函数
function getTacticTypeName(type) {
    const types = {
        0: '未知',
        1: '主动',
        2: '被动',
        3: '指挥',
        4: '突击',
        5: '阵法',
        6: '兵种'
    };
    return types[type] || '未知';
}

// 添加选择战法的函数
function selectTactic(id, name) {
    if (!currentTacticSelection) {
        console.error('No tactic selection found');
        return;
    }
    
    const {generalIndex, tacticIndex} = currentTacticSelection;
    
    // 找到对应的战法选择按钮
    const btn = document.getElementById(`selectTactic${generalIndex}_${tacticIndex}Btn`);
    const displayArea = document.getElementById(`tactic${generalIndex}_${tacticIndex}Display`);
    
    if (btn && displayArea) {
        // 更新按钮状态
        btn.dataset.tacticId = id;
        
        // 更新显示区域
        displayArea.style.display = 'flex';
        displayArea.querySelector('.item-name').textContent = name;
    }
    
    // 关闭弹窗
    const modal = document.getElementById('tacticSelectModal');
    modal.style.display = 'none';
}

// 添加战法搜索处理函数
function handleTacticSearch(e) {
    const searchText = e.target.value.trim();
    
    // 使用防抖，避免频繁请求
    if (window.tacticSearchTimeout) {
        clearTimeout(window.tacticSearchTimeout);
    }
    
    window.tacticSearchTimeout = setTimeout(() => {
        currentTacticPage = 1;
        loadTacticList(searchText);
    }, 300);
} 

// 修改加载兵书数据的函数
async function loadWarbooksByType(generalId, warbookType, generalIndex) {
    try {
        console.log('请求兵书数据:', {generalId, warbookType, generalIndex});
        
        // 使用正确的 API 地址和参数
        const response = await fetch(`https://3game.tech/v1/general_warbook/list?GeneralId=${generalId}&Type=${warbookType}`);
        const data = await response.json();
        
        console.log('获取到的兵书数据:', data); // 调试日志
        
        // 找到对应的兵书内容容器
        const booksContent = document.querySelector(`.general-container[data-index="${generalIndex}"] .books-content`);
        if (!booksContent) {
            throw new Error('未找到兵书内容容器');
        }
        
        // 初始化选择状态
        if (!selectedWarbooks[generalId]) {
            selectedWarbooks[generalId] = {};
        }
        if (!selectedWarbooks[generalId][warbookType]) {
            selectedWarbooks[generalId][warbookType] = {
                level2: [],
                level3: []
            };
        }
        
        const selectedBooks = selectedWarbooks[generalId][warbookType];
        
        // 获取当前类型的兵书数据
        const typeBooks = data.WarBookMapList?.[warbookType] || {};
        const level2Books = typeBooks['2'] || [];
        const level3Books = typeBooks['3'] || [];
        
        console.log('分类后的兵书:', { level2Books, level3Books }); // 调试日志
        
        // 渲染兵书列表
        booksContent.innerHTML = `
            <div class="books-section">
                <h4>二级兵书（限选1个）</h4>
                <div class="books-grid">
                    ${level2Books.length > 0 ? level2Books.map(book => `
                        <div class="warbook-item ${selectedBooks.level2.includes(book.Id) ? 'selected' : ''}"
                             onclick="toggleBookSelection(${book.Id}, 2, this, ${generalId}, ${warbookType})"
                             data-level="2">
                            <div class="name">${book.Name}</div>
                            ${book.Desc ? `<div class="desc">${book.Desc}</div>` : ''}
                            ${selectedBooks.level2.includes(book.Id) ? '<div class="selected-mark">✓</div>' : ''}
                        </div>
                    `).join('') : '<div class="no-data">暂无二级兵书</div>'}
                </div>
            </div>
            <div class="books-section">
                <h4>三级兵书（限选2个）</h4>
                <div class="books-grid">
                    ${level3Books.length > 0 ? level3Books.map(book => `
                        <div class="warbook-item ${selectedBooks.level3.includes(book.Id) ? 'selected' : ''}"
                             onclick="toggleBookSelection(${book.Id}, 3, this, ${generalId}, ${warbookType})"
                             data-level="3">
                            <div class="name">${book.Name}</div>
                            ${book.Desc ? `<div class="desc">${book.Desc}</div>` : ''}
                            ${selectedBooks.level3.includes(book.Id) ? '<div class="selected-mark">✓</div>' : ''}
                        </div>
                    `).join('') : '<div class="no-data">暂无三级兵书</div>'}
                </div>
            </div>
        `;
        
    } catch (error) {
        console.error('加载兵书数据失败:', error);
        alert('加载兵书失败，请重试');
    }
} 

// 修改兵书选择切换函数
function toggleBookSelection(bookId, level, element, generalId, warbookType) {
    // 初始化选择状态
    if (!selectedWarbooks[generalId]) {
        selectedWarbooks[generalId] = {};
    }
    if (!selectedWarbooks[generalId][warbookType]) {
        selectedWarbooks[generalId][warbookType] = {
            level2: [],
            level3: []
        };
    }
    
    const selectedList = selectedWarbooks[generalId][warbookType][`level${level}`];
    const isSelected = element.classList.contains('selected');
    
    if (isSelected) {
        // 取消选择
        element.classList.remove('selected');
        element.querySelector('.selected-mark')?.remove();
        const index = selectedList.indexOf(bookId);
        if (index > -1) {
            selectedList.splice(index, 1);
        }
    } else {
        // 检查选择数量限制
        const maxSelect = level === 2 ? 1 : 2; // 二级兵书限选1个，三级兵书限选2个
        if (selectedList.length >= maxSelect) {
            alert(`${level}级兵书最多选择${maxSelect}个`);
            return;
        }
        
        // 如果是二级兵书，先清除之前的选择
        if (level === 2) {
            const container = element.closest('.books-grid');
            const prevSelected = container.querySelector('.warbook-item.selected');
            if (prevSelected) {
                prevSelected.classList.remove('selected');
                prevSelected.querySelector('.selected-mark')?.remove();
                selectedList.length = 0;
            }
        }
        
        // 添加选择
        element.classList.add('selected');
        const mark = document.createElement('div');
        mark.className = 'selected-mark';
        mark.textContent = '✓';
        element.appendChild(mark);
        selectedList.push(bookId);
    }
} 

// 添加标签页切换初始化函数
function initializeTabButtons() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const generalContainers = document.querySelectorAll('.general-container');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const index = button.dataset.index;
            console.log('切换到武将:', index);
            
            // 更新标签按钮状态
            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // 更新武将容器显示状态
            generalContainers.forEach(container => {
                if (container.dataset.index === index) {
                    container.style.display = 'block';
                } else {
                    container.style.display = 'none';
                }
            });
        });
    });
}

// 添加特技按钮初始化函数
function initializeSkillButtons() {
    for (let i = 1; i <= 3; i++) {
        const generalContainer = document.querySelector(`.general-container[data-index="${i}"]`);
        if (!generalContainer) continue;

        const skillsGroup = generalContainer.querySelector('.skills-group');
        if (!skillsGroup) continue;

        const tabs = skillsGroup.querySelectorAll('.skills-tab');
        
        tabs.forEach(tab => {
            tab.addEventListener('click', async () => {
                // 获取当前武将ID
                const generalDisplay = document.getElementById(`general${i}Display`);
                const generalId = generalDisplay?.dataset?.generalId;
                
                if (!generalId) {
                    alert('请先选择武将');
                    return;
                }
                
                // 更新标签激活状态
                const allTabs = skillsGroup.querySelectorAll('.skills-tab');
                allTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                // 获取特技类型
                const skillType = parseInt(tab.dataset.type);
                
                // 加载对应类型的特技数据
                await loadSpecialTechList(skillType, i);
            });
        });
    }
}

// 修改特技选择切换函数
function toggleSkillSelection(skillId, generalIndex, element) {
    const container = element.closest('.skills-grid');
    const selectedItems = container.querySelectorAll('.skill-item.selected');
    const isSelected = element.classList.contains('selected');
    const maxSelect = 2; // 每种类型最多选择2个特技
    
    if (isSelected) {
        // 取消选择
        element.classList.remove('selected');
        element.querySelector('.selected-mark')?.remove();
    } else {
        // 检查是否超过最大选择数量
        if (selectedItems.length >= maxSelect) {
            alert(`每种类型的特技最多选择${maxSelect}个`);
            return;
        }
        
        // 添加选择
        element.classList.add('selected');
        const mark = document.createElement('div');
        mark.className = 'selected-mark';
        mark.textContent = '✓';
        element.appendChild(mark);
    }
}

// 修改特技列表渲染函数
async function loadSpecialTechList(type, generalIndex) {
    try {
        console.log('请求特技数据:', {type, generalIndex});
        
        // 修改 URL，添加分页参数
        const response = await fetch(`https://3game.tech/v1/special_tech/list?Type=${type}&PageNo=1&PageSize=500`);
        const data = await response.json();
        
        console.log('获取到的特技数据:', data); // 调试日志
        
        // 找到对应的特技内容容器
        const skillsContent = document.querySelector(`.general-container[data-index="${generalIndex}"] .skills-content`);
        if (!skillsContent) {
            throw new Error('未找到特技内容容器');
        }
        
        // 获取特技数据
        const skills = data.SpecialTechList || [];
        
        // 渲染特技列表
        skillsContent.innerHTML = `
            <div class="skills-grid">
                ${skills.map(skill => `
                    <div class="skill-item" 
                         data-id="${skill.Id}"
                         onclick="toggleSkillSelection(${skill.Id}, ${generalIndex}, this)">
                        <div class="skill-name">${skill.Name}</div>
                        ${skill.Desc ? `<div class="skill-desc">${skill.Desc}</div>` : ''}
                        <div class="selected-mark" style="display: none;">✓</div>
                    </div>
                `).join('') || '<div class="no-data">暂无特技数据</div>'}
            </div>
        `;
        
    } catch (error) {
        console.error('加载特技数据失败:', error);
        alert('加载特技失败，请重试');
    }
}

// 添加验证函数
function validateTeamProperties() {
    const teamName = document.getElementById('teamName').value.trim();
    const armType = document.getElementById('armType').value;
    const group = document.getElementById('group').value;
    
    if (!teamName) {
        alert('请输入队伍名称');
        return false;
    }
    
    if (!armType) {
        alert('请选择兵种');
        return false;
    }
    
    if (!group) {
        alert('请选择势力');
        return false;
    }
    
    return true;
}

// 添加收集武将ID的函数
function collectGeneralIds() {
    const generalIds = [];
    for (let i = 1; i <= 3; i++) {
        const generalDisplay = document.getElementById(`general${i}Display`);
        if (generalDisplay && generalDisplay.dataset.generalId) {
            generalIds.push(parseInt(generalDisplay.dataset.generalId));
        }
    }
    return generalIds;
}

// 添加收集战法ID的函数
function collectTacticIds() {
    const tacticIds = [];
    for (let i = 1; i <= 3; i++) {
        for (let j = 1; j <= 2; j++) {
            const tacticBtn = document.getElementById(`selectTactic${i}_${j}Btn`);
            if (tacticBtn && tacticBtn.dataset.tacticId) {
                tacticIds.push(parseInt(tacticBtn.dataset.tacticId));
            }
        }
    }
    return tacticIds;
}

// 添加收集兵种适性ID的函数
function collectArmTypeAbilityIds() {
    const abilityIds = [];
    for (let i = 1; i <= 3; i++) {
        const input = document.getElementById(`armTypeAbility${i}`);
        if (input && input.value) {
            abilityIds.push(parseInt(input.value));
        }
    }
    return abilityIds;
}

// 添加收集属性加点ID的函数
function collectAttrAdditionIds() {
    const attrIds = [];
    for (let i = 1; i <= 3; i++) {
        const input = document.getElementById(`attrAddition${i}`);
        if (input && input.value) {
            attrIds.push(parseInt(input.value));
        }
    }
    return attrIds;
}

// 添加收集特技ID的函数
function collectTechIds() {
    const techIds = [];
    for (let i = 1; i <= 3; i++) {
        const generalTechs = [];
        const generalContainer = document.querySelector(`.general-container[data-index="${i}"]`);
        if (generalContainer) {
            const selectedTechs = generalContainer.querySelectorAll('.skill-item.selected');
            selectedTechs.forEach(tech => {
                if (tech.dataset.id) {
                    generalTechs.push(parseInt(tech.dataset.id));
                }
            });
        }
        techIds.push(generalTechs);
    }
    return techIds;
} 