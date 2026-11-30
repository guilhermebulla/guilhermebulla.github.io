rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function ehMusico() {
      return request.auth != null && request.auth.uid == 'shP9eBMUNzbJi3yrDVekqNRraNt2';
    }

    // Aparelho é opcional para não derrubar pedidos antigos nem clientes em cache.
    // Se vier, precisa ser string de 8 a 64 caracteres.
    function aparelhoOk() {
      return !request.resource.data.keys().hasAny(['aparelho'])
        || (request.resource.data.aparelho is string
            && request.resource.data.aparelho.size() >= 8
            && request.resource.data.aparelho.size() <= 64);
    }

    match /pedidos/{doc} {
      allow read: if resource.data.arquivado == false || ehMusico();

      allow create: if request.resource.data.keys().hasOnly(['songId','title','artist','requester','requesterKey','status','createdAt','show','arquivado','aparelho'])
        && request.resource.data.keys().hasAll(['songId','title','artist','requester','requesterKey','status','createdAt','show','arquivado'])
        && aparelhoOk()
        && request.resource.data.arquivado == false
        && request.resource.data.status == 'fila'
        && request.resource.data.createdAt is timestamp
        && request.resource.data.songId is int && request.resource.data.songId >= 0
        && request.resource.data.title is string && request.resource.data.title.size() >= 1 && request.resource.data.title.size() <= 100 && request.resource.data.title.matches('[^<>]*')
        && request.resource.data.artist is string && request.resource.data.artist.size() >= 1 && request.resource.data.artist.size() <= 80 && request.resource.data.artist.matches('[^<>]*')
        && request.resource.data.requester is string && request.resource.data.requester.size() >= 1 && request.resource.data.requester.size() <= 40 && request.resource.data.requester.matches('[^<>]*')
        && request.resource.data.requesterKey is string && request.resource.data.requesterKey.size() >= 1 && request.resource.data.requesterKey.size() <= 40 && request.resource.data.requesterKey.matches('[^<>]*')
        && request.resource.data.show is int && request.resource.data.show >= 1;

      allow update, delete: if ehMusico();
    }

    match /pedidos/{pedido}/apoios/{nome} {
      allow get: if resource == null || resource.data.arquivado == false || ehMusico();
      allow list: if resource.data.arquivado == false || ehMusico();

      allow create: if request.resource.data.keys().hasOnly(['requester','requesterKey','show','createdAt','arquivado'])
        && request.resource.data.keys().hasAll(['requester','requesterKey','show','createdAt','arquivado'])
        && request.resource.data.arquivado == false
        && request.resource.data.createdAt is timestamp
        && request.resource.data.requester is string && request.resource.data.requester.size() >= 1 && request.resource.data.requester.size() <= 40 && request.resource.data.requester.matches('[^<>]*')
        && request.resource.data.requesterKey is string && request.resource.data.requesterKey.size() >= 1 && request.resource.data.requesterKey.size() <= 40 && request.resource.data.requesterKey.matches('[^<>]*')
        && request.resource.data.requesterKey == nome
        && request.resource.data.show is int && request.resource.data.show >= 1
        && get(/databases/$(database)/documents/pedidos/$(pedido)).data.status == 'fila'
        && get(/databases/$(database)/documents/pedidos/$(pedido)).data.show == request.resource.data.show;

      // Só o campo arquivado pode mudar, e só pelo músico (migração e arquivamento)
      allow update: if ehMusico()
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['arquivado']);

      allow delete: if ehMusico()
        || (resource.data.requesterKey == nome
            && get(/databases/$(database)/documents/pedidos/$(pedido)).data.status == 'fila');
    }

    match /{path=**}/apoios/{nome} {
      allow read: if resource.data.arquivado == false || ehMusico();
    }

    match /show/{doc} {
      allow read: if true;
      allow write: if ehMusico();
    }
  }
}
