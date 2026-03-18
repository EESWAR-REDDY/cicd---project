Kubernetes manifests for Car Rental app

Files:
- `namespace.yaml` - namespace `car-rental`
- `configmap.yaml` - application ConfigMap
- `secret.yaml` - application Secret (stringData)
- `mongo-pvc.yaml` - PVC for MongoDB
- `mongo-deployment.yaml` - MongoDB Deployment + Service
- `app-deployment.yaml` - Application Deployment + NodePort Service

Quick deploy (requires `kubectl` and cluster access):

```bash
# apply namespace first
kubectl apply -f k8s/namespace.yaml
# apply all manifests
kubectl apply -f k8s/
```

Access the app locally (NodePort):

 - If using minikube: `minikube service car-rental-service -n car-rental --url`
 - If using kind: expose or port-forward the service:
   `kubectl port-forward svc/car-rental-service 3000:3000 -n car-rental`
