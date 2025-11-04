const { createApp, computed, reactive, ref } = Vue

createApp({
  setup() {
    // 左侧菜单
    const activeMenu = ref('question') // 直接进入题目管理，演示更直观
    const onSelectMenu = (key) => { activeMenu.value = key }

    // ===== 用户：保持原有逻辑 =====
    const filters = reactive({ keyword: '', region1: '', region2: '' })
    const onSearch = () => { ElMessage.success('已按条件查询用户') }

    const users = ref([
      { date: '2016-05-02', name: '王小虎', pwd: '123456' },
      { date: '2016-05-04', name: '王小虎', pwd: '123456' },
      { date: '2016-05-01', name: '王小虎', pwd: '123456' },
      { date: '2016-05-03', name: '王小虎', pwd: '123456' },
    ])
    const pageUser = ref(1)
    const pageSize = 10
    const pagedUsers = computed(() => users.value.slice((pageUser.value-1)*pageSize, pageUser.value*pageSize))

    const dlgUser = ref(false)
    const uForm = reactive({ date: '', name: '', pwd: '' })
    const onAddUser = () => { Object.assign(uForm, { date: '', name: '', pwd: '' }); dlgUser.value = true }
    const onEditUser = (row) => { Object.assign(uForm, row); dlgUser.value = true }
    const onDeleteUser = (row) => {
      ElMessageBox.confirm(`确定删除用户「${row.name}」吗？`, '提示', { type:'warning' })
        .then(()=>{ users.value = users.value.filter(r=>r!==row); ElMessage.success('已删除') })
        .catch(()=>{})
    }
    const saveUser = () => {
      if (!uForm.name) return ElMessage.error('请输入用户名')
      const exists = users.value.find(u => u.name===uForm.name && u.date===uForm.date)
      if (!exists) users.value.unshift({ date: uForm.date || '2016-05-02', name: uForm.name, pwd: uForm.pwd || '123456' })
      dlgUser.value = false
      ElMessage.success('保存成功')
    }

    // ===== 题目：按截图样式重排 =====
    const questions = ref([
      { title: '法国的首都是哪个城市？', options: ['巴黎','里昂','马赛','波尔多'], answer: '巴黎' },
      { title: '中国的首都是哪个城市？', options: ['上海','广州','北京','深圳'], answer: '北京' },
      { title: '日本的首都是哪个城市？', options: ['大阪','京都','东京','名古屋'], answer: '东京' },
      { title: '英国的首都是哪个城市？', options: ['曼彻斯特','伯明翰','利物浦','伦敦'], answer: '伦敦' },
    ])
    const join = (arr) => arr.map(x=>String(x)).join('，')
    const qFilters = reactive({ keyword: '' })
    const questionsView = computed(() =>
      questions.value.map(q => ({ ...q, optionsText: join(q.options) }))
    )
    const questionsFiltered = computed(() => {
      const kw = qFilters.keyword.trim().toLowerCase()
      if (!kw) return questionsView.value
      return questionsView.value.filter(q =>
        q.title.toLowerCase().includes(kw) ||
        q.optionsText.toLowerCase().includes(kw) ||
        String(q.answer).toLowerCase().includes(kw)
      )
    })
    const pageQuestion = ref(1)
    const qTotal = computed(() => questionsFiltered.value.length)
    const pagedQuestions = computed(() =>
      questionsFiltered.value.slice((pageQuestion.value-1)*pageSize, pageQuestion.value*pageSize)
    )

    const onSearchQuestion = () => {
      pageQuestion.value = 1
      ElMessage.success('已按题目关键词查询')
    }

    const dlgQuestion = ref(false)
    const qForm = reactive({ title:'', a:'', b:'', c:'', d:'', answer:'' })
    const onEditQuestion = (row) => {
      Object.assign(qForm, { title: row.title, a: row.options[0], b: row.options[1], c: row.options[2], d: row.options[3], answer: row.answer })
      dlgQuestion.value = true
    }
    const onDeleteQuestion = (row) => {
      ElMessageBox.confirm(`确定删除题目「${row.title}」吗？`, '提示', { type:'warning' })
        .then(()=>{ questions.value = questions.value.filter(r=>r!==row); ElMessage.success('已删除') })
        .catch(()=>{})
    }
    const saveQuestion = () => {
      if (!qForm.title) return ElMessage.error('请输入问题内容')
      const newQ = { title: qForm.title, options: [qForm.a, qForm.b, qForm.c, qForm.d], answer: qForm.answer || qForm.a }
      questions.value.unshift(newQ)
      dlgQuestion.value = false
      ElMessage.success('保存成功')
    }

    // 顶部“添加…”按钮分流
    const onAdd = () => {
      if (activeMenu.value === 'user') onAddUser()
      else dlgQuestion.value = true
    }

    return {
      // 菜单
      activeMenu, onSelectMenu,
      // 用户
      filters, onSearch, users, pageUser, pageSize, pagedUsers,
      dlgUser, uForm, onEditUser, onDeleteUser, saveUser,
      // 题目（新样式）
      qFilters, onSearchQuestion,
      questions, qTotal, pageQuestion, pagedQuestions,
      dlgQuestion, qForm, saveQuestion, onEditQuestion, onDeleteQuestion,
      onAdd
    }
  }
}).use(ElementPlus).mount('#app')
