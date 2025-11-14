require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const methodOverride = require('method-override');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const { Disciplina, Projeto, initDB } = require('./models');

const app = express();
const port = 3000;

initDB();

// ================= MIDDLEWARE =================
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(methodOverride('_method'));

// ================= DADOS FIXOS =================
const DADOS_ESTUDANTE = {
    nomeCompleto: "João Victor Dos Reis Santos",
    curso: "Desenvolvimento de Software Multiplataforma (DSM)",
    instituicao: "Fatec (Profº Jessen Vidal - São José dos Campos)",
    anoDeIngresso: 2025,
    email: "batata@batata.com",
    telefone: "(xx) xxxxx-xxxx"
};

// ================= ROTAS GET =================

// Página inicial
app.get('/', (req, res) => {
    res.render('index', { nome: DADOS_ESTUDANTE.nomeCompleto });
});

// Sobre
app.get('/sobre', (req, res) => {
    res.render('sobre', { estudante: DADOS_ESTUDANTE });
});

// Disciplinas (listar do banco)
app.get('/disciplinas', async (req, res) => {
    const disciplinas = await Disciplina.findAll();
    res.render('disciplinas', { disciplinas: disciplinas.map(d => d.toJSON()) });
});

// Projetos (listar do banco)
app.get('/projetos', async (req, res) => {
    const projetos = await Projeto.findAll();
    res.render('projetos', { projetos: projetos.map(p => p.toJSON()) });
});

// Contato
app.get('/contato', (req, res) => {
    res.render('contato', { estudante: DADOS_ESTUDANTE });
});

// Dashboard
app.get('/dashboard', async (req, res) => {
    const projetos = (await Projeto.findAll()).map(p => p.toJSON());
    const disciplinas = (await Disciplina.findAll()).map(d => d.toJSON());

    const projetosConcluidos = projetos.filter(p => p.concluido).length;

    const todasTecnologiasEmUso = projetos.flatMap(p => p.tecnologias || []);

    const contagemTecnologias = todasTecnologiasEmUso.reduce((acc, tec) => {
        acc[tec] = (acc[tec] || 0) + 1;
        return acc;
    }, {});

    const tecnologiasDashboard = Object.entries(contagemTecnologias).map(([nome, contagem]) => ({
        nome,
        contagem
    }));

    const tecnologiasMaisUsadasTop5 = [...tecnologiasDashboard]
        .sort((a, b) => b.contagem - a.contagem)
        .slice(0, 5);

    res.render('dashboard', {
        totalDisciplinas: disciplinas.length,
        totalProjetos: projetos.length,
        projetosConcluidos,
        tecnologiasMaisUsadas: tecnologiasDashboard,
        tecnologiasMaisUsadasTop5
    });
});

// ================= CRUD DISCIPLINAS =================

// Criar
app.post('/disciplinas', async (req, res) => {
    const { nome } = req.body;
    if (nome) await Disciplina.create({ nome });
    res.redirect('/disciplinas');
});

// Atualizar
app.put('/disciplinas/:id', async (req, res) => {
    await Disciplina.update(
        { nome: req.body.nome },
        { where: { id: req.params.id } }
    );

    if (req.headers.accept?.includes('text/html')) res.redirect('/disciplinas');
    else res.status(204).send();
});

// Deletar
app.delete('/disciplinas/:id', async (req, res) => {
    await Disciplina.destroy({ where: { id: req.params.id } });

    if (req.headers.accept?.includes('text/html')) res.redirect('/disciplinas');
    else res.status(204).send();
});

// ================= CRUD PROJETOS =================

// Criar
app.post('/projetos', async (req, res) => {
    const { titulo, descricao, link, tecnologias, concluido } = req.body;

    await Projeto.create({
        titulo,
        descricao,
        link: link || "#",
        tecnologias: tecnologias ? tecnologias.split(',').map(t => t.trim()) : [],
        concluido: !!concluido
    });

    res.redirect('/projetos');
});

// Atualizar
app.put('/projetos/:id', async (req, res) => {
    const { titulo, descricao, link, tecnologias, concluido } = req.body;

    await Projeto.update(
        {
            titulo,
            descricao,
            link: link || "#",
            tecnologias: tecnologias ? tecnologias.split(',').map(t => t.trim()) : [],
            concluido: !!concluido
        },
        { where: { id: req.params.id } }
    );

    if (req.headers.accept?.includes('text/html')) res.redirect('/projetos');
    else res.status(204).send();
});

// Deletar
app.delete('/projetos/:id', async (req, res) => {
    await Projeto.destroy({ where: { id: req.params.id } });

    if (req.headers.accept?.includes('text/html')) res.redirect('/projetos');
    else res.status(204).send();
});

// ================= SWAGGER =================



// ================= Comment =================
const swaggerOptions = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Portfólio Acadêmico API",
            version: "1.0.0",
            description: "API de projetos, disciplinas e estudante"
        }
    },
    apis: ["./app.js"]
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ================= SERVER =================
app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});

/**
 * @swagger
 * tags:
 *   - name: Disciplinas
 *     description: Operações relacionadas às disciplinas
 *   - name: Projetos
 *     description: Operações relacionadas aos projetos
 */

/**
 * @swagger
 * /disciplinas:
 *   get:
 *     summary: Lista todas as disciplinas
 *     tags: [Disciplinas]
 *     responses:
 *       200:
 *         description: Lista de disciplinas
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   nome:
 *                     type: string
 *   post:
 *     summary: Cria uma nova disciplina
 *     tags: [Disciplinas]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nome
 *             properties:
 *               nome:
 *                 type: string
 *     responses:
 *       201:
 *         description: Disciplina criada com sucesso
 */

/**
 * @swagger
 * /disciplinas/{id}:
 *   put:
 *     summary: Atualiza uma disciplina existente
 *     tags: [Disciplinas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nome:
 *                 type: string
 *     responses:
 *       204:
 *         description: Disciplina atualizada com sucesso
 *   delete:
 *     summary: Deleta uma disciplina
 *     tags: [Disciplinas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Disciplina deletada com sucesso
 */

/**
 * @swagger
 * /projetos:
 *   get:
 *     summary: Lista todos os projetos
 *     tags: [Projetos]
 *     responses:
 *       200:
 *         description: Lista de projetos
 *   post:
 *     summary: Cria um novo projeto
 *     tags: [Projetos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - titulo
 *               - descricao
 *             properties:
 *               titulo:
 *                 type: string
 *               descricao:
 *                 type: string
 *               link:
 *                 type: string
 *               tecnologias:
 *                 type: array
 *                 items:
 *                   type: string
 *               concluido:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Projeto criado com sucesso
 */

/**
 * @swagger
 * /projetos/{id}:
 *   put:
 *     summary: Atualiza um projeto existente
 *     tags: [Projetos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               titulo:
 *                 type: string
 *               descricao:
 *                 type: string
 *               link:
 *                 type: string
 *               tecnologias:
 *                 type: array
 *                 items:
 *                   type: string
 *               concluido:
 *                 type: boolean
 *     responses:
 *       204:
 *         description: Projeto atualizado com sucesso
 *   delete:
 *     summary: Deleta um projeto
 *     tags: [Projetos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Projeto deletado com sucesso
*/

/**
 * @swagger
 * /:
 *   get:
 *     summary: Página inicial
 *     description: Retorna a página inicial do portfólio
 *     responses:
 *       200:
 *         description: Página inicial HTML
 */

/**
 * @swagger
 * /sobre:
 *   get:
 *     summary: Página sobre
 *     description: Retorna informações do estudante
 *     responses:
 *       200:
 *         description: Página sobre HTML
 */

/**
 * @swagger
 * /contato:
 *   get:
 *     summary: Página de contato
 *     description: Retorna a página de contato do estudante
 *     responses:
 *       200:
 *         description: Página de contato HTML
 */

/**
 * @swagger
 * /dashboard:
 *   get:
 *     summary: Dashboard
 *     description: Mostra estatísticas de projetos e disciplinas
 *     responses:
 *       200:
 *         description: Página do dashboard HTML
*/
