// 全局变量
let currentGeneralId = null;
let currentWarbookType = null;
let warbookData = null;
let selectedWarbooks = {
    // generalId: { level2: [], level3: [] }
};
let allGenerals = [];
let currentPage = 1;
const pageSize = 10;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', async () => {
    // 加载武将列表
    await loadGeneralList();
    
    // 添加搜索功能
    document.getElementById('generalSearch').addEventListener('input', handleGeneralSearch);
    
    // 添加兵书类型选择事件
    document.querySelectorAll('.type-btn').forEach(btn => {
        btn.addEventListener('click', () => selectWarbookType(parseInt(btn.dataset.type)));
    });
});

// 加载武将列表
async function loadGeneralList(searchName = '') {
    try {
        // 构建URL，添加搜索参数
        const url = searchName 
            ? `https://3game.tech/v1/general/list?Name=${encodeURIComponent(searchName)}`
            : 'https://3game.tech/v1/general/list';
            
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.Meta.status_code === 0) {
            allGenerals = data.GeneralList;
            updateGeneralList();
            updatePagination();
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
    
    if (!allGenerals || allGenerals.length === 0) {
        container.innerHTML = '<div class="no-data">未找到武将</div>';
        return;
    }
    
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    const pageGenerals = allGenerals.slice(start, end);
    
    container.innerHTML = pageGenerals.map(general => {
        const isSelected = String(general.BaseInfo.Id) === String(currentGeneralId);
        return `
            <div class="general-item ${isSelected ? 'selected' : ''}"
                 data-id="${general.BaseInfo.Id}"
                 onclick="selectGeneral(${general.BaseInfo.Id}, '${general.BaseInfo.Name}')">
                <img src="${general.BaseInfo.AvatarUrl}" alt="${general.BaseInfo.Name}" class="general-avatar">
                <div class="general-name">${general.BaseInfo.Name}</div>
            </div>
        `;
    }).join('');
}

// 添加更新分页控件的函数
function updatePagination() {
    const totalPages = Math.ceil(allGenerals.length / pageSize);
    
    const paginationHtml = `
        <div class="pagination">
            <button onclick="changePage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>上一页</button>
            <span>${currentPage} / ${totalPages}</span>
            <button onclick="changePage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>下一页</button>
        </div>
    `;
    
    // 添加分页控件到列表下方
    const paginationContainer = document.getElementById('paginationContainer');
    paginationContainer.innerHTML = paginationHtml;
}

// 添加切换页面的函数
function changePage(page) {
    const totalPages = Math.ceil(allGenerals.length / pageSize);
    if (page < 1 || page > totalPages) return;
    
    currentPage = page;
    updateGeneralList();
    updatePagination();
}

// 搜索武将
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

// 选择武将
async function selectGeneral(id, name) {
    currentGeneralId = id;
    
    // 更新选中状态
    document.querySelectorAll('.general-item').forEach(item => {
        item.classList.toggle('selected', item.dataset.id === String(id));
    });
    
    // 显示兵书编辑器
    document.getElementById('warbookEditor').style.display = 'block';
    
    // 加载武将已选择的兵书数据
    await loadGeneralWarbooks(id);
    
    // 默认选中第一个兵书类型并显示
    const firstTypeBtn = document.querySelector('.type-btn');
    if (firstTypeBtn) {
        firstTypeBtn.click();
    }
}

// 修改加载武将已选择兵书的函数
async function loadGeneralWarbooks(generalId) {
    try {
        const response = await fetch(`https://3game.tech/v1/general_warbook/list?GeneralId=${generalId}`);
        const data = await response.json();
        
        if (data.Meta.status_code === 0) {
            // 保存原始兵书数据用于显示
            warbookData = data.WarBookMapList;
            
            // 初始化该武将的兵书选择状态
            selectedWarbooks[generalId] = {};
            
            // 解析已选择的兵书
            Object.entries(data.WarBookMapList).forEach(([type, levelBooks]) => {
                selectedWarbooks[generalId][type] = {
                    level2: [],
                    level3: []
                };
                
                // 处理三级兵书
                if (levelBooks['3']) {
                    selectedWarbooks[generalId][type].level3 = levelBooks['3'].map(book => book.Id);
                }
            });
            
            console.log('已加载武将兵书选择状态:', selectedWarbooks[generalId]);
        }
    } catch (error) {
        console.error('加载武将兵书数据失败:', error);
    }
}

// 修改显示兵书列表的函数
async function displayWarbooks() {
    if (!currentWarbookType) return;
    
    let allTypeBooks;
    let selectedTypeBooks = selectedWarbooks[currentGeneralId]?.[currentWarbookType] || {};
    
    // 获取全量兵书列表
    try {
        const response = await fetch('https://3game.tech/v1/warbook/list');
        const data = await response.json();
        
        if (data.Meta.status_code === 0) {
            allTypeBooks = data.WarBookMap[currentWarbookType];
            
            // 合并已选择的兵书数据
            ['2', '3'].forEach(level => {
                if (allTypeBooks[level]) {
                    allTypeBooks[level] = allTypeBooks[level].map(book => ({
                        ...book,
                        selected: selectedTypeBooks[`level${level}`]?.includes(book.Id)
                    }));
                }
            });
        }
    } catch (error) {
        console.error('获取兵书列表失败:', error);
        return;
    }
    
    if (!allTypeBooks) return;
    
    // 显示二级兵书
    const level2Container = document.getElementById('level2Books');
    level2Container.innerHTML = `
        <h3>二级兵书（限选3个）</h3>
        <div class="warbook-grid">
            ${(allTypeBooks['2'] || []).map(book => {
                const isSelected = selectedTypeBooks[`level2`]?.includes(book.Id) || false;
                return `
                    <div class="warbook-item ${isSelected ? 'selected' : ''}"
                         data-type="${book.Type}"
                         onclick="toggleBookSelection(${book.Id}, 2, this)">
                        <div class="name">${book.Name}</div>
                        <div class="desc">${book.Desc || ''}</div>
                        <div class="book-type">${getWarbookTypeName(book.Type)}</div>
                        ${isSelected ? '<div class="selected-mark">✓</div>' : ''}
                    </div>
                `;
            }).join('') || '<div class="no-data">暂无二级兵书</div>'}
        </div>
    `;
    
    // 显示三级兵书
    const level3Container = document.getElementById('level3Books');
    level3Container.innerHTML = `
        <h3>三级兵书（限选5个）</h3>
        <div class="warbook-grid">
            ${(allTypeBooks['3'] || []).map(book => {
                const isSelected = selectedTypeBooks[`level3`]?.includes(book.Id) || false;
                return `
                    <div class="warbook-item ${isSelected ? 'selected' : ''}"
                         data-type="${book.Type}"
                         onclick="toggleBookSelection(${book.Id}, 3, this)">
                        <div class="name">${book.Name}</div>
                        <div class="desc">${book.Desc || ''}</div>
                        <div class="book-type">${getWarbookTypeName(book.Type)}</div>
                        ${isSelected ? '<div class="selected-mark">✓</div>' : ''}
                    </div>
                `;
            }).join('') || '<div class="no-data">暂无三级兵书</div>'}
        </div>
    `;
}

// 添加获取兵书类型名称的辅助函数
function getWarbookTypeName(type) {
    const types = {
        1: '作战',
        2: '虚实',
        3: '军形',
        4: '九变',
        5: '始计',
        6: '用间'
    };
    return types[type] || '未知';
}

// 修改兵书类型选择函数
function selectWarbookType(type) {
    currentWarbookType = type;
    
    // 更新类型按钮状态
    document.querySelectorAll('.type-btn').forEach(btn => {
        btn.classList.toggle('selected', parseInt(btn.dataset.type) === type);
    });
    
    // 显示对应类型的兵书
    displayWarbooks();
}

// 修改检查兵书是否被选中的函数
function isBookSelected(generalId, bookId, level) {
    if (!selectedWarbooks[generalId] || 
        !selectedWarbooks[generalId][currentWarbookType] || 
        !selectedWarbooks[generalId][currentWarbookType][`level${level}`]) {
        return false;
    }
    return selectedWarbooks[generalId][currentWarbookType][`level${level}`].includes(bookId);
}

// 修改切换兵书选择状态的函数
function toggleBookSelection(bookId, level, element) {
    if (!currentGeneralId || !currentWarbookType) return;
    
    // 初始化选择状态
    if (!selectedWarbooks[currentGeneralId]) {
        selectedWarbooks[currentGeneralId] = {};
    }
    if (!selectedWarbooks[currentGeneralId][currentWarbookType]) {
        selectedWarbooks[currentGeneralId][currentWarbookType] = {
            level2: [],
            level3: []
        };
    }
    
    const selectedList = selectedWarbooks[currentGeneralId][currentWarbookType][`level${level}`];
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
        // 选择兵书
        if (level === 2) {
            // 二级兵书最多选择3个
            if (selectedList.length >= 3) {
                alert('二级兵书最多选择3个');
                return;
            }
        } else if (level === 3) {
            // 三级兵书最多选择5个
            if (selectedList.length >= 5) {
                alert('三级兵书最多选择5个');
                return;
            }
        }
        
        element.classList.add('selected');
        const mark = document.createElement('div');
        mark.className = 'selected-mark';
        mark.textContent = '✓';
        element.appendChild(mark);
        selectedList.push(bookId);
    }
    
    // 更新本地存储的选择状态
    warbookData[currentWarbookType] = warbookData[currentWarbookType] || {};
    warbookData[currentWarbookType][level] = warbookData[currentWarbookType][level] || [];
    
    // 更新选中状态到 warbookData
    const existingBook = warbookData[currentWarbookType][level].find(book => book.Id === bookId);
    if (existingBook && !isSelected) {
        // 如果已存在且是新选中的，不需要操作
    } else if (!existingBook && !isSelected) {
        // 如果不存在且是新选中的，添加到列表
        warbookData[currentWarbookType][level].push({
            Id: bookId,
            Type: currentWarbookType,
            Level: level
        });
    } else if (existingBook && isSelected) {
        // 如果存在且是取消选中的，从列表中移除
        warbookData[currentWarbookType][level] = warbookData[currentWarbookType][level]
            .filter(book => book.Id !== bookId);
    }
    
    console.log(`武将${currentGeneralId}的兵书选择状态:`, selectedWarbooks[currentGeneralId]);
}

// 修改提交兵书配置的函数
async function submitWarbooks() {
    if (!currentGeneralId) {
        alert('请先选择武将');
        return;
    }

    // 准备提交数据
    const submitData = {
        GeneralId: currentGeneralId,
        WarBookMapList: {}
    };

    // 收集所有类型的兵书数据
    if (selectedWarbooks[currentGeneralId]) {
        // 遍历所有兵书类型（1-6）
        for (let type = 1; type <= 6; type++) {
            const typeBooks = selectedWarbooks[currentGeneralId][type];
            if (typeBooks) {
                submitData.WarBookMapList[type] = {
                    2: typeBooks.level2.map(id => ({ Id: id })),
                    3: typeBooks.level3.map(id => ({ Id: id }))
                };
            }
        }
    }

    // 合并已有的兵书数据（如果有的话）
    if (warbookData) {
        Object.entries(warbookData).forEach(([type, levelBooks]) => {
            if (!submitData.WarBookMapList[type]) {
                submitData.WarBookMapList[type] = {};
            }
            
            // 合并二级兵书
            if (levelBooks['2']) {
                const existingIds = submitData.WarBookMapList[type]['2']?.map(book => book.Id) || [];
                levelBooks['2'].forEach(book => {
                    if (!existingIds.includes(book.Id)) {
                        if (!submitData.WarBookMapList[type]['2']) {
                            submitData.WarBookMapList[type]['2'] = [];
                        }
                        submitData.WarBookMapList[type]['2'].push({ Id: book.Id });
                    }
                });
            }
            
            // 合并三级兵书
            if (levelBooks['3']) {
                const existingIds = submitData.WarBookMapList[type]['3']?.map(book => book.Id) || [];
                levelBooks['3'].forEach(book => {
                    if (!existingIds.includes(book.Id)) {
                        if (!submitData.WarBookMapList[type]['3']) {
                            submitData.WarBookMapList[type]['3'] = [];
                        }
                        submitData.WarBookMapList[type]['3'].push({ Id: book.Id });
                    }
                });
            }
        });
    }

    console.log('提交的兵书数据:', submitData); // 调试日志

    try {
        const response = await fetch('https://3game.tech/v1/general_warbook/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(submitData)
        });

        const result = await response.json();
        
        if (result.Meta && result.Meta.status_code === 0) {
            alert('保存成功！');
            // 重新加载武将的兵书数据
            await loadGeneralWarbooks(currentGeneralId);
        } else {
            const errorMsg = result.Meta?.status_msg || '未知错误';
            alert(`保存失败：${errorMsg}`);
        }
    } catch (error) {
        console.error('提交失败:', error);
        alert('保存失败，请重试');
    }
}

// 添加一些样式
const style = document.createElement('style');
style.textContent = `
.search-box {
    margin-bottom: 20px;
    position: relative;
}

.search-box input {
    width: 100%;
    padding: 8px 12px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 14px;
    transition: all 0.3s;
}

.search-box input:focus {
    border-color: #4CAF50;
    box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.2);
    outline: none;
}

.no-data {
    text-align: center;
    padding: 20px;
    color: #666;
}

.general-avatar {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    margin-bottom: 5px;
}
`;
document.head.appendChild(style); 