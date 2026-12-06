<!-- [SECCIÓN] Panel de Editores y Admin -->
<template>
  <div>
    <NavBar />
    <PageHero titulo="Panel de Administración" subtitulo="Gestiona eventos, noticias, mochila y roles de Chicani." />
    <main class="seccion">
      <div class="contenedor">
        <div class="admin-tabs">
          <button :class="['btn-secundario', { active: tab === 'eventos' }]" @click="tab = 'eventos'">Crear Evento</button>
          <button :class="['btn-secundario', { active: tab === 'gestionar' }]" @click="tab = 'gestionar'">Gestionar Eventos</button>
          <button :class="['btn-secundario', { active: tab === 'noticias' }]" @click="tab = 'noticias'">Crear Noticia</button>
          <button v-if="authStore.isAdmin" :class="['btn-secundario', { active: tab === 'usuarios' }]" @click="tab = 'usuarios'">
            Usuarios
          </button>
        </div>

        <p v-if="msg" class="msg-ok">{{ msg }}</p>
        <p v-if="errMsg" class="msg-err">{{ errMsg }}</p>

        <!-- [SECCIÓN] Formulario Crear Evento -->
        <form v-if="tab === 'eventos'" class="tarjeta admin-form" @submit.prevent="crearEvento">
          <input v-model="evForm.nombre" required placeholder="Nombre del evento" />

          <div class="cat-row">
            <select v-model="evForm.categoria">
              <option v-for="c in categories" :key="c.id" :value="c.nombre">{{ c.nombre }}</option>
            </select>
            <input v-model="newCategory" placeholder="Nueva categoría..." />
            <button type="button" class="btn-secundario" @click="agregarCategoria">+ Agregar</button>
          </div>
          <div class="paste-zone" tabindex="0" @paste="pegarQrCategoria">
            <span>Haz clic aquí y presiona <strong>Ctrl+V</strong> para pegar el QR de "{{ evForm.categoria }}" (o elige archivo):</span>
            <input type="file" accept="image/*" @change="subirQrCategoria" />
            <div v-if="currentCategoryQr" class="qr-preview-row">
              <img :src="currentCategoryQr" alt="QR categoría" class="paste-preview" />
              <button type="button" class="btn-secundario" @click="borrarQrCategoria">Quitar QR</button>
            </div>
          </div>

          <label class="field-label">
            Fecha y hora del evento
            <input v-model="evForm.fecha" type="datetime-local" required />
          </label>

          <input v-model="evForm.detalle" required maxlength="90" :placeholder="`Detalle corto (${evForm.detalle.length}/90)`" />
          <textarea v-model="evForm.contexto" rows="3" required placeholder="Descripción completa" />

          <div class="paste-zone" tabindex="0" @paste="pegarImagenEvento">
            <span>Imagen de portada del evento · Haz clic y presiona <strong>Ctrl+V</strong> (o elige archivo):</span>
            <input type="file" accept="image/*" @change="subirImagenEvento" />
            <img v-if="evForm.imagenes[0]" :src="evForm.imagenes[0]" alt="Portada evento" class="paste-preview" />
          </div>

          <div class="cat-row">
            <label class="field-label">
              Precio por persona (Bs)
              <input v-model.number="evForm.precio" type="number" min="0" required />
            </label>
            <label class="field-label">
              Cupo máximo de personas
              <input v-model.number="evForm.cupo_maximo" type="number" min="1" required />
            </label>
          </div>
          <textarea
            v-model="evForm.incluye_pago"
            rows="3"
            placeholder="¿Qué incluye al pagar? (Solo se muestra en el checkout, ej. Espacio para acampar, 2 caminatas, maestros de meditación...)"
          />

          <div class="mochila-box">
            <h3>Qué llevar en la mochila ({{ selectedItemIds.length }} seleccionados)</h3>
            <div class="mochila-grid">
              <div
                v-for="it in catalogItems"
                :key="it.id"
                :class="['mochila-item', { 'mochila-item--on': selectedItemIds.includes(it.id) }]"
              >
                <button type="button" class="mochila-pick" @click="toggleItem(it.id)">
                  <img :src="it.imagen || 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=200&q=60'" :alt="it.nombre" />
                  <span>{{ it.nombre }}</span>
                </button>
                <label class="mochila-edit">
                  Cambiar foto
                  <input type="file" accept="image/*" hidden @change="cambiarFotoItem(it.id, $event)" />
                </label>
              </div>
            </div>

            <div class="paste-zone new-item-box" tabindex="0" @paste="pegarImagenItem">
              <strong>¿Falta algún ítem? Haz clic aquí y presiona Ctrl+V para pegar su foto:</strong>
              <img v-if="newItem.imagen" :src="newItem.imagen" alt="Vista previa ítem" class="paste-preview" />
              <div class="new-item-row">
                <input v-model="newItem.nombre" placeholder="Nombre (ej. Sombrero)" />
                <input v-model="newItem.detalle" placeholder="Detalle corto" />
                <input type="file" accept="image/*" @change="subirImagenItem" />
                <button type="button" class="btn-secundario" @click="agregarItemCatalogo">Guardar ítem</button>
              </div>
            </div>
          </div>

          <button type="submit" class="btn-primario">Publicar Evento</button>
        </form>

        <!-- [SECCIÓN] Formulario Crear Noticia con Editor Enriquecido y Galería -->
        <form v-if="tab === 'noticias'" class="tarjeta admin-form" @submit.prevent="crearNoticia">
          <input v-model="newsForm.titulo" required placeholder="Título de la noticia" />
          <input v-model="newsForm.nota" required maxlength="90" :placeholder="`Nota corta (${newsForm.nota.length}/90)`" />

          <div class="paste-zone field-label" tabindex="0" @paste="pegarImagenNoticia">
            <span>Portada y galería ({{ newsForm.imagenes.length }} fotos) · Haz clic aquí y presiona <strong>Ctrl+V</strong>:</span>
            <input type="file" accept="image/*" multiple @change="subirImagenNoticia" />
            <div class="thumbs" v-if="newsForm.imagenes.length">
              <img v-for="(img, i) in newsForm.imagenes" :key="i" :src="img" class="thumb" />
            </div>
          </div>

          <div class="editor-toolbar">
            <button type="button" @click="formatText('bold')"><b>B</b></button>
            <button type="button" @click="formatText('italic')"><i>I</i></button>
            <button type="button" @click="formatText('underline')"><u>U</u></button>
            <button type="button" @click="formatText('insertUnorderedList')">• Lista</button>
            <label class="editor-img-btn">
              + Imagen en texto
              <input type="file" accept="image/*" hidden @change="insertarImagenEnTexto" />
            </label>
          </div>
          <div ref="editorRef" class="editor-area" contenteditable="true" @input="syncEditor" @paste="pegarImagenEnTexto" />

          <button type="submit" class="btn-primario">Publicar Noticia</button>
        </form>

        <div v-if="tab === 'gestionar'" class="tarjeta admin-users">
          <form v-if="editingEvent" class="admin-form" @submit.prevent="guardarEdicionEvento">
            <h3>Editando: {{ editingEvent.nombre }}</h3>
            <input v-model="editingEvent.nombre" required placeholder="Nombre" />
            <div class="cat-row">
              <input v-model.number="editingEvent.precio" type="number" min="0" placeholder="Precio Bs" />
              <input v-model.number="editingEvent.cupo_maximo" type="number" min="0" placeholder="Cupo máximo" />
            </div>
            <input v-model="editingEvent.detalle" maxlength="90" required placeholder="Detalle corto" />
            <textarea v-model="editingEvent.contexto" rows="3" required placeholder="Descripción" />
            <button type="submit" class="btn-primario">Guardar cambios</button>
          </form>

          <div v-for="ev in eventsList" :key="ev.id" class="ev-manage-row">
            <img :src="ev.imagenes?.[0] || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=200&q=60'" class="thumb" />
            <div>
              <strong>{{ ev.nombre }}</strong>
              <p class="ev-cupo">
                Inscritos: <b>{{ ev.asistentes ?? 0 }} / {{ ev.cupo_maximo ?? 40 }}</b>
                ({{ (ev.cupo_maximo ?? 40) <= (ev.asistentes ?? 0) ? 'LLENO' : `Faltan ${(ev.cupo_maximo ?? 40) - (ev.asistentes ?? 0)}` }}) · Bs {{ ev.precio ?? 0 }}
              </p>
            </div>
            <div class="ev-manage-actions">
              <button type="button" class="btn-secundario" @click="marcarPrincipal(ev)">
                {{ ev.es_principal ? '⭐ Principal' : '☆ Elegir' }}
              </button>
              <button type="button" class="btn-secundario" @click="verInscritos(ev)">Inscritos</button>
              <button type="button" class="btn-secundario" @click="sumarInscrito(ev.id)">+1</button>
              <button type="button" class="btn-secundario" @click="restarInscrito(ev.id)">-1</button>
              <button type="button" class="btn-secundario" @click="editarEvento(ev)">Editar</button>
              <button type="button" class="btn-secundario" @click="marcarLleno(ev)">Lleno</button>
              <button type="button" class="btn-secundario" @click="eliminarEvento(ev.id)">Borrar</button>
            </div>
          </div>

          <div v-if="viewingGuestsFor" class="guests-panel">
            <h3>Inscritos en: {{ viewingGuestsFor }} ({{ selectedEventGuests.length }})</h3>
            <div v-for="g in selectedEventGuests" :key="g.id" class="user-row">
              <div>
                <strong>{{ g.nombre || g.email }}</strong> ({{ g.contador }} pers.) · Código: <code>{{ g.codigo_asistencia || 'N/A' }}</code>
                · Bs {{ g.total_pagado ?? 0 }} ({{ g.metodo_pago }})
              </div>
              <button v-if="g.estado_pago !== 'pagado'" type="button" class="btn-primario" @click="aprobarPago(g.id)">
                Aprobar pago
              </button>
              <span v-else class="msg-ok">✅ Pagado</span>
            </div>
          </div>
        </div>

        <div v-if="tab === 'usuarios' && authStore.isAdmin" class="tarjeta admin-users">
          <div v-for="u in users" :key="u.id" class="user-row">
            <span>{{ u.email }} ({{ u.nombre || 'Sin nombre' }})</span>
            <select :value="u.rol" @change="cambiarRol(u.id, ($event.target as HTMLSelectElement).value)">
              <option value="user">user</option>
              <option value="editor">editor</option>
              <option value="admin">admin</option>
            </select>
          </div>
        </div>
      </div>
    </main>
    <FooterBar />
  </div>
</template>

<script lang="ts" src="./AdminView.ts"></script>

<style scoped>
.admin-tabs { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 1.5rem; }
.admin-form { max-width: 820px; padding: 2rem; display: flex; flex-direction: column; gap: 1rem; }
.admin-form input, .admin-form textarea, .admin-form select { padding: 0.7rem; border: 1px solid var(--arena); border-radius: 10px; font-family: inherit; }
.cat-row { display: grid; grid-template-columns: 1fr 1fr auto; gap: 0.6rem; }
.field-label { display: flex; flex-direction: column; gap: 0.35rem; font-weight: 600; font-size: 0.88rem; }
.mochila-box { border-top: 1px solid var(--arena); padding-top: 1rem; }
.mochila-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 0.7rem; margin: 0.8rem 0 1rem; }
.mochila-item { border: 2px solid var(--arena); border-radius: 12px; padding: 0.45rem; background: var(--nieve); display: flex; flex-direction: column; align-items: center; gap: 0.3rem; }
.mochila-pick { background: none; border: none; width: 100%; display: flex; flex-direction: column; align-items: center; gap: 0.35rem; font-size: 0.8rem; font-weight: 600; }
.mochila-pick img { width: 100%; height: 68px; object-fit: cover; border-radius: 8px; }
.mochila-item--on { border-color: var(--verde-bosque); background: #eaf4ee; }
.mochila-edit { font-size: 0.72rem; color: var(--naranja-tierra); cursor: pointer; text-decoration: underline; }
.new-item-box { background: var(--crema); padding: 0.9rem; border-radius: 12px; font-size: 0.85rem; }
.new-item-row { display: grid; gap: 0.5rem; margin-top: 0.5rem; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); }
.thumbs { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: 0.5rem; }
.thumb { width: 72px; height: 54px; object-fit: cover; border-radius: 8px; }
.paste-zone { border: 2px dashed var(--arena); border-radius: 12px; padding: 0.9rem; background: var(--crema); display: flex; flex-direction: column; gap: 0.5rem; cursor: pointer; outline: none; transition: all 0.2s ease; }
.paste-zone:focus { border-color: var(--verde-bosque); border-style: solid; background: #eaf4ee; box-shadow: 0 0 0 3px rgba(30, 91, 58, 0.15); }
.paste-preview { width: 96px; height: 96px; object-fit: cover; border-radius: 10px; border: 1px solid var(--arena); background: var(--nieve); }
.editor-toolbar { display: flex; gap: 0.5rem; flex-wrap: wrap; background: var(--crema); padding: 0.5rem; border-radius: 10px; border: 1px solid var(--arena); }
.editor-toolbar button, .editor-img-btn { padding: 0.35rem 0.7rem; border: 1px solid var(--arena); background: var(--nieve); border-radius: 6px; font-size: 0.85rem; cursor: pointer; }
.editor-area { min-height: 180px; padding: 0.9rem; border: 1px solid var(--arena); border-radius: 10px; background: var(--nieve); outline: none; }
.admin-users { padding: 1.5rem; display: flex; flex-direction: column; gap: 0.9rem; }
.ev-manage-row { display: grid; grid-template-columns: 76px 1fr auto; gap: 1rem; align-items: center; padding: 0.9rem; border: 1px solid var(--arena); border-radius: 12px; background: var(--crema); }
.ev-cupo { font-size: 0.85rem; color: var(--tinta-suave); margin-top: 0.2rem; }
.ev-manage-actions { display: flex; flex-wrap: wrap; gap: 0.45rem; }
.ev-manage-actions .btn-secundario { padding: 0.4rem 0.8rem; font-size: 0.8rem; }
.user-row { display: flex; justify-content: space-between; align-items: center; padding-bottom: 0.6rem; border-bottom: 1px solid var(--arena); }
.msg-ok { color: var(--exito); font-weight: 700; margin-bottom: 1rem; }
.msg-err { color: var(--error); font-weight: 700; margin-bottom: 1rem; }
</style>
